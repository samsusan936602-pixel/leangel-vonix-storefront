import { describe, expect, it } from "vitest";
import { catalog } from "./catalog";
import { getActivePurchasableVariant } from "./catalog-public";
import { getRelatedProducts } from "./product-discovery";

describe("getRelatedProducts", () => {
  it("returns at most four unique same-category products and excludes the current product", () => {
    const current = catalog[0];
    const related = getRelatedProducts(current);

    expect(related).toHaveLength(4);
    expect(new Set(related.map((product) => product.handle)).size).toBe(related.length);
    expect(related.every((product) => product.category === current.category)).toBe(true);
    expect(related.some((product) => product.handle === current.handle)).toBe(false);
  });

  it("ranks purchasable products first and preserves catalog order within each group", () => {
    const current = catalog.find((product) => product.category === "crochet")!;
    const candidates = catalog.filter((product) => product.category === current.category && product.handle !== current.handle);
    const expected = [
      ...candidates.filter((product) => getActivePurchasableVariant(product)),
      ...candidates.filter((product) => !getActivePurchasableVariant(product)),
    ].slice(0, 12);

    expect(getRelatedProducts(current, 12).map((product) => product.handle))
      .toEqual(expected.map((product) => product.handle));
  });

  it("returns canonical catalog objects without mutation", () => {
    const current = catalog[0];
    const before = structuredClone(catalog);
    const related = getRelatedProducts(current, 4);

    expect(catalog).toEqual(before);
    for (const product of related) {
      expect(catalog.find((candidate) => candidate.handle === product.handle)).toBe(product);
    }
  });

  it("returns an empty list for a non-positive limit", () => {
    expect(getRelatedProducts(catalog[0], 0)).toEqual([]);
    expect(getRelatedProducts(catalog[0], -1)).toEqual([]);
  });
});
