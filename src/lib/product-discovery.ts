import { catalog } from "./catalog";
import { getActivePurchasableVariant } from "./catalog-public";
import type { Product } from "./types";

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  if (limit <= 0) return [];
  const candidates = catalog.filter((candidate) =>
    candidate.category === product.category && candidate.handle !== product.handle,
  );
  const purchasable = candidates.filter((candidate) => getActivePurchasableVariant(candidate));
  const unavailable = candidates.filter((candidate) => !getActivePurchasableVariant(candidate));
  return [...purchasable, ...unavailable].slice(0, limit);
}
