import { describe, expect, it } from "vitest";
import { merchantCatalogPriceOverrides } from "@/config/catalog-overrides";
import { rawCatalogFixtures } from "@/test/catalog-fixtures";
import { applyCatalogPriceOverrides } from "./catalog-overrides";

describe("merchant catalog price overrides", () => {
  it("applies 9.90 USD to exactly the 15 approved zero-amount variants without mutating the source", () => {
    const before = structuredClone(rawCatalogFixtures);
    const effective = applyCatalogPriceOverrides(rawCatalogFixtures, merchantCatalogPriceOverrides);
    const affected = effective.flatMap((product) => product.variants)
      .filter((variant) => merchantCatalogPriceOverrides.some((item) => item.variantId === variant.id));

    expect(affected).toHaveLength(15);
    expect(affected.every((variant) => variant.price.amount === 9.9 && variant.price.currencyCode === "USD")).toBe(true);
    expect(rawCatalogFixtures).toEqual(before);
  });

  it("preserves approved identity, availability, options, and every non-target price", () => {
    const effective = applyCatalogPriceOverrides(rawCatalogFixtures, merchantCatalogPriceOverrides);
    const sourceById = new Map(rawCatalogFixtures.flatMap((product) => product.variants).map((variant) => [variant.id, variant]));

    for (const variant of effective.flatMap((product) => product.variants)) {
      const source = sourceById.get(variant.id)!;
      expect(variant.sku).toBe(source.sku);
      expect(variant.availableForSale).toBe(source.availableForSale);
      expect(variant.selectedOptions).toEqual(source.selectedOptions);
      if (!merchantCatalogPriceOverrides.some((item) => item.variantId === variant.id)) {
        expect(variant.price).toEqual(source.price);
      }
    }
  });

  it("rejects duplicate, unknown, mismatched-SKU, invalid-price, and changed-source overrides", () => {
    const base = merchantCatalogPriceOverrides.map((item) => ({ ...item, price: { ...item.price } }));
    expect(() => applyCatalogPriceOverrides(rawCatalogFixtures, base.map((item, index) => index === 1 ? { ...item, variantId: base[0].variantId } : item))).toThrow(/duplicate/i);
    expect(() => applyCatalogPriceOverrides(rawCatalogFixtures, base.map((item, index) => index === 0 ? { ...item, variantId: "variant-UNKNOWN" } : item))).toThrow(/unknown/i);
    expect(() => applyCatalogPriceOverrides(rawCatalogFixtures, base.map((item, index) => index === 0 ? { ...item, expectedSku: "WRONG" } : item))).toThrow(/SKU/i);
    expect(() => applyCatalogPriceOverrides(rawCatalogFixtures, base.map((item, index) => index === 0 ? { ...item, price: { amount: -1, currencyCode: "USD" as const } } : item))).toThrow(/price/i);

    const changedSource = structuredClone(rawCatalogFixtures);
    const changedVariant = changedSource.flatMap((product) => product.variants).find((variant) => variant.id === base[0].variantId)!;
    changedVariant.price.amount = 1;
    expect(() => applyCatalogPriceOverrides(changedSource, base)).toThrow(/no longer zero/i);
  });
});
