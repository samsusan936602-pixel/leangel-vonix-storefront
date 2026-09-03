import { describe, expect, it } from "vitest";
import { applyCatalogFactOverrides, validateCatalogFactOverrides } from "./catalog-facts.mjs";

const sourceProduct = {
  id: "product-1",
  handle: "source-backed-product",
  title: "Source Backed Product",
  description: "An incomplete source description...",
  tagline: "An incomplete source description...",
  skillLevel: "not-specified",
  projectHours: "Not specified",
  materials: [],
  includes: [],
  source: {
    pageUrl: "https://maker.example/products/source-backed-product",
    type: "scraped-pending-license",
  },
  variants: [{ id: "variant-1", sku: "SKU-1", price: { amount: 0, currencyCode: "USD" } }],
};

const validLedger = {
  schemaVersion: 1,
  records: [{
    handle: sourceProduct.handle,
    sourceUrl: sourceProduct.source.pageUrl,
    verifiedAt: "2026-07-15T00:00:00.000Z",
    description: "A concise factual description supported by the matching official page.",
    skillLevel: "beginner",
    projectHours: "2 hours",
    materials: ["Cotton yarn"],
    includes: ["Crochet hook", "Instructions"],
  }],
};

describe("source-backed catalog fact overrides", () => {
  it("merges only reviewed fact fields without changing canonical commerce identity", () => {
    const [effective] = applyCatalogFactOverrides([sourceProduct], validLedger);

    expect(effective).toMatchObject({
      id: sourceProduct.id,
      handle: sourceProduct.handle,
      description: validLedger.records[0].description,
      skillLevel: "beginner",
      projectHours: "2 hours",
      materials: ["Cotton yarn"],
      includes: ["Crochet hook", "Instructions"],
      source: sourceProduct.source,
      variants: sourceProduct.variants,
    });
    expect(effective).not.toHaveProperty("sourceUrl");
    expect(effective).not.toHaveProperty("verifiedAt");
    expect(sourceProduct.description).toMatch(/\.\.\.$/);
  });

  it.each([
    ["unsupported schema", { ...validLedger, schemaVersion: 2 }],
    ["duplicate handle", { ...validLedger, records: [...validLedger.records, validLedger.records[0]] }],
    ["unknown handle", { ...validLedger, records: [{ ...validLedger.records[0], handle: "unknown" }] }],
    ["mismatched source", { ...validLedger, records: [{ ...validLedger.records[0], sourceUrl: "https://maker.example/products/other" }] }],
    ["invalid date", { ...validLedger, records: [{ ...validLedger.records[0], verifiedAt: "July 15" }] }],
    ["invalid skill", { ...validLedger, records: [{ ...validLedger.records[0], skillLevel: "expert" }] }],
    ["empty material", { ...validLedger, records: [{ ...validLedger.records[0], materials: [""] }] }],
    ["empty includes", { ...validLedger, records: [{ ...validLedger.records[0], includes: [] }] }],
    ["no facts", { ...validLedger, records: [{
      handle: sourceProduct.handle,
      sourceUrl: sourceProduct.source.pageUrl,
      verifiedAt: "2026-07-15T00:00:00.000Z",
    }] }],
    ["canonical replacement", { ...validLedger, records: [{ ...validLedger.records[0], variants: [] }] }],
  ])("rejects %s records", (_label, ledger) => {
    expect(() => validateCatalogFactOverrides([sourceProduct], ledger)).toThrow();
    expect(() => applyCatalogFactOverrides([sourceProduct], ledger)).toThrow();
  });

  it("supports honest partial records and leaves unreviewed products untouched", () => {
    const second = { ...sourceProduct, id: "product-2", handle: "untouched", source: { ...sourceProduct.source, pageUrl: "https://maker.example/products/untouched" } };
    const partial = { ...validLedger, records: [{
      handle: sourceProduct.handle,
      sourceUrl: sourceProduct.source.pageUrl,
      verifiedAt: "2026-07-15T00:00:00.000Z",
      includes: ["Instructions"],
    }] };

    const result = applyCatalogFactOverrides([sourceProduct, second], partial);

    expect(result[0].includes).toEqual(["Instructions"]);
    expect(result[0].materials).toEqual([]);
    expect(result[1]).toEqual(second);
  });
});
