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
});
