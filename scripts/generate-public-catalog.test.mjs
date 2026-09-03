import { describe, expect, it } from "vitest";
import factOverrides from "../config/catalog-fact-overrides.json";
import publicCatalog from "../src/data/public-catalog.json";
import { buildPublicCatalog } from "./generate-public-catalog.mjs";

describe("generated public catalog", () => {
  it("matches the fail-closed projection of canonical catalog data and approved overrides", () => {
    expect(publicCatalog).toEqual(buildPublicCatalog());
  });

  it("contains no internal provenance or audit fields", () => {
    const serialized = JSON.stringify(publicCatalog);
    expect(serialized).not.toMatch(/scraped-pending-license|fetchedAt|pageUrl|sourceUrl|verifiedAt|imageUrl|licenseUrl|evidenceReference|commercial-publication/i);
  });

  it("projects reviewed product facts but strips their verification metadata", () => {
    const record = factOverrides.records.find(({ handle }) => handle === "crochet-the-mandala-coasters-crochet-kit");
    const product = buildPublicCatalog().find(({ handle }) => handle === record.handle);

    expect(product).toMatchObject({
      description: record.description,
      tagline: record.tagline,
      skillLevel: record.skillLevel,
      projectHours: record.projectHours,
      materials: record.materials,
      includes: record.includes,
    });
    expect(product).not.toHaveProperty("sourceUrl");
    expect(product).not.toHaveProperty("verifiedAt");
  });

  it("publishes a complete reviewed summary for every catalog product", () => {
    const products = buildPublicCatalog();

    expect(factOverrides.records).toHaveLength(products.length);
    expect(factOverrides.records.every(({ tagline }) => typeof tagline === "string" && /[.!?]$/.test(tagline))).toBe(true);
    expect(products.every(({ tagline }) => typeof tagline === "string" && /[.!?]$/.test(tagline))).toBe(true);
  });
});
