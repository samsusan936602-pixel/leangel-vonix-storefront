import type { CatalogPriceOverride } from "@/config/catalog-overrides";
import type { CatalogProduct, ProductVariant } from "./types";

const APPROVED_OVERRIDE_COUNT = 15;

export function applyCatalogPriceOverrides(
  products: readonly CatalogProduct[],
  overrides: readonly CatalogPriceOverride[],
): CatalogProduct[] {
  if (overrides.length !== APPROVED_OVERRIDE_COUNT) {
    throw new Error(`Expected ${APPROVED_OVERRIDE_COUNT} catalog price overrides.`);
  }

  const byId = new Map<string, CatalogPriceOverride>();
  for (const override of overrides) {
    if (byId.has(override.variantId)) {
      throw new Error(`Duplicate override: ${override.variantId}`);
    }
    if (!Number.isFinite(override.price.amount) || override.price.amount < 0 || override.price.currencyCode !== "USD") {
      throw new Error(`Invalid override price: ${override.variantId}`);
    }
    byId.set(override.variantId, override);
  }

  const sourceById = new Map<string, ProductVariant>();
  const sourceCounts = new Map<string, number>();
  for (const variant of products.flatMap((product) => product.variants)) {
    sourceById.set(variant.id, variant);
    sourceCounts.set(variant.id, (sourceCounts.get(variant.id) ?? 0) + 1);
  }

  for (const override of overrides) {
    const source = sourceById.get(override.variantId);
    if (!source) {
      throw new Error(`Unknown override variant: ${override.variantId}`);
    }
    if (sourceCounts.get(override.variantId) !== 1) {
      throw new Error(`Non-unique source variant: ${override.variantId}`);
    }
    if (source.sku !== override.expectedSku) {
      throw new Error(`SKU mismatch: ${override.variantId}`);
    }
    if (source.price.amount !== 0 || source.price.currencyCode !== "USD") {
      throw new Error(`Source price is no longer zero USD: ${override.variantId}`);
    }
  }

  return products.map((product) => ({
    ...product,
    variants: product.variants.map((variant) => {
      const override = byId.get(variant.id);
      return override ? { ...variant, price: { ...override.price } } : variant;
    }),
  }));
}
