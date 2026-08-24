import { describe, expect, it } from "vitest";
import { catalog, getFeaturedProducts, getProductsByCategory } from "./catalog";
import { rawCatalogFixtures as catalogDataForTesting } from "@/test/catalog-fixtures";

describe("catalog", () => {
  it("contains at least twenty unique SKUs in each craft category", () => {
    const categories = ["crochet", "embroidery", "painting", "clay", "bookbinding"] as const;

    expect(new Set(catalog.flatMap((product) => product.variants.map((variant) => variant.sku))).size)
      .toBe(catalog.reduce((count, product) => count + product.variants.length, 0));
    categories.forEach((category) => {
      expect(getProductsByCategory(category).length).toBeGreaterThanOrEqual(20);
    });
  });

  it("returns a balanced featured selection", () => {
    const featured = getFeaturedProducts(5);
    expect(featured).toHaveLength(5);
    expect(new Set(featured.map((product) => product.category)).size).toBe(5);
  });

  it("uses traceable scraped products and local high-resolution images", () => {
    catalogDataForTesting.forEach((product) => {
      expect(product.source.type).toBe("scraped-pending-license");
      expect(product.source.pageUrl).toMatch(/^https:\/\//);
      expect(product.source.fetchedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(product.image).toMatch(/^\/images\/products\//);
      expect(product.imageWidth).toBeGreaterThanOrEqual(1200);
      expect(product.imageHeight).toBeGreaterThanOrEqual(1200);
    });
  });

  it("uses the merchant-approved 9.90 USD price for the 15 existing PAT variants", () => {
    const affected = catalog.flatMap((product) => product.variants)
      .filter((variant) => /^PAT(?:0932|0974|1188|1191|187[2-7]S|206[7-9]|208[78])$/.test(variant.sku));

    expect(affected).toHaveLength(15);
    expect(affected.every((variant) => variant.price.amount === 9.9 && variant.price.currencyCode === "USD")).toBe(true);
    expect(new Set(affected.map((variant) => variant.sku)).size).toBe(15);
    expect(affected.filter((variant) => variant.availableForSale)).toHaveLength(9);
    expect(affected.filter((variant) => !variant.availableForSale)).toHaveLength(6);
  });
});
