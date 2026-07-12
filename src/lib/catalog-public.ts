import type { CatalogProduct, Product } from "./types";

export interface CatalogFacets {
  levels: NonNullable<Product["skillLevel"]>[];
  times: string[];
  materials: string[];
}

export function toPublicProduct(raw: CatalogProduct): Product {
  const { source: _source, rating: _rating, reviewCount: _reviewCount, ...safe } = raw;
  return {
    ...safe,
    tagline: safe.tagline || undefined,
    skillLevel: safe.skillLevel === "not-specified" ? undefined : safe.skillLevel,
    projectHours: safe.projectHours === "Not specified" ? undefined : safe.projectHours,
    materials: safe.materials?.length ? safe.materials : undefined,
    includes: safe.includes?.length ? safe.includes : undefined,
    colors: safe.colors?.length ? safe.colors : undefined,
    availability: safe.variants.some((variant) => variant.availableForSale)
      ? "available"
      : "unavailable",
  };
}

export function canAddToCart(product: Product): boolean {
  const variant = product.variants[0];
  return Boolean(
    product.availability === "available" &&
    variant && variant.id && variant.sku && variant.availableForSale &&
    Number.isFinite(variant.price.amount) && variant.price.amount >= 0 &&
    /^[A-Z]{3}$/.test(variant.price.currencyCode),
  );
}

export function getCatalogCurrencies(products: Product[]): string[] {
  return [...new Set(products.flatMap((product) =>
    product.variants.map((variant) => variant.price.currencyCode),
  ))];
}

export function deriveCatalogFacets(products: Product[]): CatalogFacets {
  return {
    levels: [...new Set(products.flatMap((product) => product.skillLevel ? [product.skillLevel] : []))],
    times: [...new Set(products.flatMap((product) => product.projectHours ? [product.projectHours] : []))],
    materials: [...new Set(products.flatMap((product) => product.materials ?? []))],
  };
}
