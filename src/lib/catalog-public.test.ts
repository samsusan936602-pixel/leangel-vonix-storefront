import { describe, expect, it } from "vitest";
import { rawCatalogFixtures as catalogDataForTesting } from "@/test/catalog-fixtures";
import {
  canAddToCart,
  deriveCatalogFacets,
  getCatalogCurrencies,
  toPublicProduct,
  getActivePurchasableVariant,
  getCurrencyVariant,
  getVerifiedOptionGroups,
} from "./catalog-public";

describe("public catalog projection", () => {
  it("removes all internal provenance from visitor products", () => {
    const product = toPublicProduct(catalogDataForTesting[0]);
    expect(product).not.toHaveProperty("source");
    expect(JSON.stringify(product)).not.toMatch(/license|fetchedAt|pageUrl|imageUrl/i);
  });

  it("does not project newly added internal fields", () => {
    const raw = { ...catalogDataForTesting[0], internalNote: "do not publish" };
    const product = toPublicProduct(raw);

    expect(product).not.toHaveProperty("internalNote");
    expect(JSON.stringify(product)).not.toContain("do not publish");
  });

  it("requires a complete available variant before allowing add to cart", () => {
    const product = toPublicProduct(catalogDataForTesting[0]);
    expect(canAddToCart(product)).toBe(product.variants[0].availableForSale);
    expect(canAddToCart({ ...product, variants: [] })).toBe(false);
    expect(canAddToCart({
      ...product,
      variants: [{ ...product.variants[0], price: { amount: Number.NaN, currencyCode: "USD" } }],
    })).toBe(false);
  });

  it("derives only facts that exist in the catalog", () => {
    const products = catalogDataForTesting.map(toPublicProduct);
    expect(getCatalogCurrencies(products)).toEqual(["USD", "AUD"]);
    expect(deriveCatalogFacets(products).materials).toEqual([]);
    expect(deriveCatalogFacets(products).times).toEqual([]);
  });

  it("resolves only structurally valid available variants in the requested currency", () => {
    const product = toPublicProduct(catalogDataForTesting[0]);
    const base = product.variants[0];
    const synthetic = { ...product, variants: [
      { ...base, id: "aud", price: { amount: 10, currencyCode: "AUD" } },
      { ...base, id: "bad-usd", availableForSale: false, price: { amount: 1, currencyCode: "USD" } },
      { ...base, id: "usd", price: { amount: 25, currencyCode: "USD" } },
      { ...base, id: "invalid", price: { amount: Number.NaN, currencyCode: "CAD" } },
    ] };
    expect(getActivePurchasableVariant(synthetic, "USD")?.id).toBe("usd");
    expect(getActivePurchasableVariant(synthetic, "AUD")?.id).toBe("aud");
    expect(getActivePurchasableVariant(synthetic, "CAD")).toBeUndefined();
    expect(getCatalogCurrencies([synthetic])).toEqual(["AUD", "USD"]);
  });

  it("separates a valid currency variant from a purchasable variant", () => {
    const product = toPublicProduct(catalogDataForTesting[0]);
    const base = product.variants[0];
    const unavailable = { ...product, variants: [{ ...base, availableForSale: false, price: { amount: 30, currencyCode: "USD" } }] };
    expect(getCurrencyVariant(unavailable, "USD")?.price.amount).toBe(30);
    expect(getActivePurchasableVariant(unavailable, "USD")).toBeUndefined();
  });

  it("derives option groups only from verified variant selections", () => {
    const product = toPublicProduct(catalogDataForTesting[0]);
    const base = product.variants[0];
    const multiVariant = {
      ...product,
      variants: [
        { ...base, id: "small-sage", title: "Small / Sage", selectedOptions: { Size: "Small", Color: "Sage" }, availableForSale: true },
        { ...base, id: "large-sage", title: "Large / Sage", selectedOptions: { Size: "Large", Color: "Sage" }, price: { amount: 48, currencyCode: "USD" }, availableForSale: true },
        { ...base, id: "small-clay", title: "Small / Clay", selectedOptions: { Size: "Small", Color: "Clay" }, availableForSale: false },
      ],
    };

    expect(getVerifiedOptionGroups(multiVariant)).toEqual([
      { name: "Size", values: ["Small", "Large"] },
      { name: "Color", values: ["Sage", "Clay"] },
    ]);
  });
});
