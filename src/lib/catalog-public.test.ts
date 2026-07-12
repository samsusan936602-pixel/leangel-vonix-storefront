import { describe, expect, it } from "vitest";
import { rawCatalogFixtures as catalogDataForTesting } from "@/test/catalog-fixtures";
import {
  canAddToCart,
  deriveCatalogFacets,
  getCatalogCurrencies,
  toPublicProduct,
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
});
