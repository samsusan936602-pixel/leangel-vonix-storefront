import type { CatalogProduct, Product, ProductVariant } from "./types";

export interface CatalogFacets {
  levels: NonNullable<Product["skillLevel"]>[];
  times: string[];
  materials: string[];
}

export interface VerifiedOptionGroup {
  name: string;
  values: string[];
}

export function toPublicProduct(raw: CatalogProduct): Product {
  return {
    id: raw.id,
    handle: raw.handle,
    title: raw.title,
    brand: raw.brand || undefined,
    tagline: raw.tagline || undefined,
    description: raw.description,
    category: raw.category,
    categoryLabel: raw.categoryLabel,
    skillLevel: raw.skillLevel === "not-specified" ? undefined : raw.skillLevel,
    projectHours: raw.projectHours === "Not specified" ? undefined : raw.projectHours,
    materials: raw.materials?.length ? raw.materials : undefined,
    includes: raw.includes?.length ? raw.includes : undefined,
    image: raw.image,
    imageWidth: raw.imageWidth,
    imageHeight: raw.imageHeight,
    imageAlt: raw.imageAlt,
    colors: raw.colors?.length ? raw.colors : undefined,
    featured: raw.featured,
    availability: raw.variants.some((variant) => variant.availableForSale)
      ? "available"
      : "unavailable",
    variants: raw.variants,
  };
}

export function isStructurallyValidVariant(variant: ProductVariant | undefined): variant is ProductVariant {
  return Boolean(variant && variant.id && variant.sku &&
    Number.isFinite(variant.price.amount) && variant.price.amount >= 0 &&
    /^[A-Z]{3}$/.test(variant.price.currencyCode));
}

export function isPurchasableVariant(variant: ProductVariant | undefined): variant is ProductVariant {
  return Boolean(isStructurallyValidVariant(variant) && variant.availableForSale);
}

export function formatVariantPrice(variant: ProductVariant | undefined): string | null {
  if (!isStructurallyValidVariant(variant)) return null;
  if (variant.price.amount === 0) return "Free";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: variant.price.currencyCode,
  }).format(variant.price.amount);
}

export function getCurrencyVariant(product: Product, currency?: string): ProductVariant | undefined {
  return product.variants.find((variant) => isStructurallyValidVariant(variant) && (!currency || variant.price.currencyCode === currency));
}

export function getDefaultPurchasableVariant(product: Product): ProductVariant | undefined {
  return getActivePurchasableVariant(product);
}

export function getActivePurchasableVariant(product: Product, currency?: string): ProductVariant | undefined {
  if (product.availability !== "available") return undefined;
  return product.variants.find((variant) => isPurchasableVariant(variant) && (!currency || variant.price.currencyCode === currency));
}

export function canAddToCart(product: Product): boolean {
  return getDefaultPurchasableVariant(product) !== undefined;
}

export function getVerifiedOptionGroups(product: Product): VerifiedOptionGroup[] {
  const names = [...new Set(product.variants.flatMap((variant) => Object.keys(variant.selectedOptions)))];
  return names.map((name) => ({
    name,
    values: [...new Set(product.variants.flatMap((variant) =>
      variant.selectedOptions[name] ? [variant.selectedOptions[name]] : [],
    ))],
  })).filter((group) => group.values.length > 0);
}

export function getVerifiedVariantLabel(variant: ProductVariant): string {
  const selectedValues = Object.values(variant.selectedOptions).filter(Boolean);
  return selectedValues.length > 0
    ? selectedValues.join(" / ")
    : variant.title.trim() || variant.sku;
}

export function getCatalogCurrencies(products: Product[]): string[] {
  return [...new Set(products.flatMap((product) =>
    product.variants.filter(isPurchasableVariant).map((variant) => variant.price.currencyCode),
  ))];
}

export function deriveCatalogFacets(products: Product[]): CatalogFacets {
  return {
    levels: [...new Set(products.flatMap((product) => product.skillLevel ? [product.skillLevel] : []))],
    times: [...new Set(products.flatMap((product) => product.projectHours ? [product.projectHours] : []))],
    materials: [...new Set(products.flatMap((product) => product.materials ?? []))],
  };
}
