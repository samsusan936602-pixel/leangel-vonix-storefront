import overrideData from "../../config/catalog-price-overrides.json";

export interface CatalogPriceOverride {
  variantId: string;
  expectedSku: string;
  price: { amount: number; currencyCode: "USD" };
}

export const merchantCatalogPriceOverrides = overrideData as readonly CatalogPriceOverride[];
