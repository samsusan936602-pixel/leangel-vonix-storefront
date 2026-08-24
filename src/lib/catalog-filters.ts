import type { CraftCategory, Product } from "./types";
import { getActivePurchasableVariant, getCurrencyVariant } from "./catalog-public";

export type PriceFilter = "under-40" | "40-60" | "60-plus";
export type TimeFilter = "up-to-6" | "7-to-10" | "11-plus";
export type SkillFilter = NonNullable<Product["skillLevel"]>;
export type CatalogSort = "featured" | "price-low" | "price-high";
export type FilterGroupKey = "categories" | "prices" | "levels" | "times" | "materials";

export interface CatalogFilterState {
  query: string;
  currency: string;
  categories: CraftCategory[];
  prices: PriceFilter[];
  levels: SkillFilter[];
  times: TimeFilter[];
  materials: string[];
  sort: CatalogSort;
}

type FilterOption<T extends string> = { value: T; label: string };

const categoryOptions: FilterOption<CraftCategory>[] = [
  { value: "crochet", label: "Crochet" },
  { value: "embroidery", label: "Embroidery" },
  { value: "painting", label: "Painting" },
  { value: "clay", label: "Clay Craft" },
  { value: "bookbinding", label: "Bookbinding" },
];
const priceOptions: FilterOption<PriceFilter>[] = [
  { value: "under-40", label: "Under $40" },
  { value: "40-60", label: "$40–59.99" },
  { value: "60-plus", label: "$60+" },
];
const levelOptions: FilterOption<SkillFilter>[] = [
  { value: "beginner", label: "Beginner" },
  { value: "confident-beginner", label: "Confident beginner" },
  { value: "intermediate", label: "Intermediate" },
];
const timeOptions: FilterOption<TimeFilter>[] = [
  { value: "up-to-6", label: "Up to 6 hours" },
  { value: "7-to-10", label: "7–10 hours" },
  { value: "11-plus", label: "11+ hours" },
];
const materialOptions: FilterOption<string>[] = [];

export const catalogFilterOptions = {
  categories: categoryOptions,
  prices: priceOptions,
  levels: levelOptions,
  times: timeOptions,
  materials: materialOptions,
} as const;

export const emptyCatalogFilterState: CatalogFilterState = {
  query: "",
  currency: "",
  categories: [],
  prices: [],
  levels: [],
  times: [],
  materials: [],
  sort: "featured",
};

const readSupported = <T extends string>(raw: string | null, options: readonly FilterOption<T>[]): T[] => {
  const requested = new Set((raw ?? "").split(",").filter(Boolean));
  return options.map(({ value }) => value).filter((value) => requested.has(value));
};

export function parseCatalogFilterState(params: URLSearchParams, products?: Product[]): CatalogFilterState {
  const sort = params.get("sort");
  return {
    query: (params.get("q") ?? "").trim(),
    currency: (params.get("currency") ?? "").trim().toUpperCase(),
    categories: readSupported(params.get("category"), categoryOptions),
    prices: readSupported(params.get("price"), priceOptions),
    levels: readSupported(params.get("level"), levelOptions),
    times: readSupported(params.get("time"), timeOptions),
    materials: readSupported(params.get("material"), products ? deriveMaterialOptions(products) : materialOptions),
    sort: sort === "price-low" || sort === "price-high" ? sort : "featured",
  };
}

export function serializeCatalogFilterState(state: CatalogFilterState, products?: Product[]): URLSearchParams {
  const normalized = parseCatalogFilterState(new URLSearchParams({
    q: state.query,
    currency: state.currency,
    category: state.categories.join(","),
    price: state.prices.join(","),
    level: state.levels.join(","),
    time: state.times.join(","),
    material: state.materials.join(","),
    sort: state.sort,
  }), products);
  const params = new URLSearchParams();
  if (normalized.query) params.set("q", normalized.query);
  if (normalized.currency) params.set("currency", normalized.currency);
  if (normalized.categories.length) params.set("category", normalized.categories.join(","));
  if (normalized.prices.length) params.set("price", normalized.prices.join(","));
  if (normalized.levels.length) params.set("level", normalized.levels.join(","));
  if (normalized.times.length) params.set("time", normalized.times.join(","));
  if (normalized.materials.length) params.set("material", normalized.materials.join(","));
  if (normalized.sort !== "featured") params.set("sort", normalized.sort);
  return params;
}

const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const deriveMaterialOptions = (products: Product[]): FilterOption<string>[] => Array.from(new Map(
  products.flatMap((product) => product.materials ?? []).map((label) => [slugify(label), label.trim()] as const)
).entries()).filter(([value, label]) => value && label).sort(([a], [b]) => a.localeCompare(b)).map(([value, label]) => ({ value, label }));
const lowerProjectHours = (value?: string): number | null => {
  if (!value) return null;
  const match = value.match(/\d+/);
  return match ? Number.parseInt(match[0], 10) : null;
};

const matchesPrice = (price: number, filter: PriceFilter) =>
  filter === "under-40" ? price < 40 : filter === "40-60" ? price >= 40 && price < 60 : price >= 60;
const matchesTime = (hours: number, filter: TimeFilter) =>
  filter === "up-to-6" ? hours <= 6 : filter === "7-to-10" ? hours >= 7 && hours <= 10 : hours >= 11;

const variantForCurrency = (product: Product, currency: string) =>
  getActivePurchasableVariant(product, currency || undefined);
const browseVariantForCurrency = (product: Product, currency: string) =>
  getCurrencyVariant(product, currency || undefined);

export function filterAndSortProducts(products: Product[], state: CatalogFilterState): Product[] {
  const query = state.query.toLowerCase();
  const result = products.filter((product) => {
    const browseVariant = browseVariantForCurrency(product, state.currency);
    const purchasableVariant = variantForCurrency(product, state.currency);
    const price = purchasableVariant?.price.amount;
    const materialSlugs = (product.materials ?? []).map(slugify);
    const projectHours = product.projectHours;
    return (
      (!query || `${product.title} ${product.description} ${product.categoryLabel}`.toLowerCase().includes(query)) &&
      browseVariant !== undefined &&
      (!state.categories.length || state.categories.includes(product.category)) &&
      (!state.prices.length || (price !== undefined && state.prices.some((filter) => matchesPrice(price, filter)))) &&
      (!state.levels.length || (product.skillLevel !== undefined && state.levels.includes(product.skillLevel))) &&
      (!state.times.length || (lowerProjectHours(projectHours) !== null && state.times.some((filter) => matchesTime(lowerProjectHours(projectHours)!, filter)))) &&
      (!state.materials.length || state.materials.some((material) => materialSlugs.includes(material)))
    );
  });
  if (state.sort === "price-low") {
    return [...result].sort((a, b) => comparePurchasablePrices(a, b, state.currency, 1));
  }
  if (state.sort === "price-high") {
    return [...result].sort((a, b) => comparePurchasablePrices(a, b, state.currency, -1));
  }
  return result;
}

function comparePurchasablePrices(a: Product, b: Product, currency: string, direction: 1 | -1) {
  const aPrice = variantForCurrency(a, currency)?.price.amount;
  const bPrice = variantForCurrency(b, currency)?.price.amount;
  if (aPrice === undefined) return bPrice === undefined ? 0 : 1;
  if (bPrice === undefined) return -1;
  return (aPrice - bPrice) * direction;
}

export function getAvailableFilterOptions(products: Product[], currency: string) {
  const categories = new Set(products.map((product) => product.category));
  const levels = new Set(products.flatMap((product) => product.skillLevel ? [product.skillLevel] : []));
  return {
    categories: categoryOptions.filter((option) => categories.has(option.value)),
    prices: priceOptions.filter((option) => products.some((product) => {
      const variant = variantForCurrency(product, currency);
      return variant !== undefined && matchesPrice(variant.price.amount, option.value);
    })),
    levels: levelOptions.filter((option) => levels.has(option.value)),
    times: timeOptions.filter((option) => products.some((product) => {
      const hours = lowerProjectHours(product.projectHours);
      return hours !== null && matchesTime(hours, option.value);
    })),
    materials: deriveMaterialOptions(products),
  };
}

export function getFacetCounts(products: Product[], state: CatalogFilterState) {
  const optionGroups = { ...catalogFilterOptions, materials: deriveMaterialOptions(products) };
  return (Object.keys(optionGroups) as FilterGroupKey[]).reduce((groups, group) => {
    const base = { ...state, [group]: [] } as CatalogFilterState;
    groups[group] = Object.fromEntries(optionGroups[group].map((option) => [
      option.value,
      filterAndSortProducts(products, { ...base, [group]: [option.value] } as CatalogFilterState).length,
    ]));
    return groups;
  }, {} as Record<FilterGroupKey, Record<string, number>>);
}

export function countActiveFilters(state: CatalogFilterState): number {
  return state.categories.length + state.prices.length + state.levels.length + state.times.length + state.materials.length;
}

export function describeActiveFilters(state: CatalogFilterState, products: Product[] = []) {
  const optionGroups = { ...catalogFilterOptions, materials: deriveMaterialOptions(products) };
  return (Object.keys(optionGroups) as FilterGroupKey[]).flatMap((group) =>
    optionGroups[group]
      .filter((option) => (state[group] as string[]).includes(option.value))
      .map((option) => ({ group, value: option.value, label: option.label })),
  );
}
