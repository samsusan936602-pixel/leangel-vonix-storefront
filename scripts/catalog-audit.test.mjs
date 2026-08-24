import { describe, expect, it } from "vitest";
import { auditCatalog, isPublicationReady } from "./catalog-audit.mjs";

const fixtureProduct = {
  handle: "crochet-fixture",
  tagline: "A source-backed introduction...",
  description: "A source-backed introduction...",
  materials: [],
  includes: [],
  skillLevel: "not-specified",
  projectHours: "Not specified",
  source: {
    type: "scraped-pending-license",
    pageUrl: "https://maker.example/products/crochet-fixture",
  },
};

const completePermission = {
  handle: fixtureProduct.handle,
  scopes: ["copy", "image", "commercial-publication"],
  evidenceReference: "rights/fixture-license.pdf",
  reviewedBy: "Rights reviewer",
  reviewedAt: "2026-07-14T00:00:00.000Z",
};

describe("catalog rights and content audit", () => {
  it("reports pending rights, truncated copy, and missing verified facts", () => {
    const report = auditCatalog([fixtureProduct], { schemaVersion: 1, records: [] });

    expect(report.products).toBe(1);
    expect(report.pendingRights).toEqual([fixtureProduct.handle]);
    expect(report.truncatedCopy).toEqual([fixtureProduct.handle]);
    expect(report.missingMaterials).toEqual([fixtureProduct.handle]);
    expect(report.missingIncludes).toEqual([fixtureProduct.handle]);
    expect(report.missingSkillLevel).toEqual([fixtureProduct.handle]);
    expect(report.missingProjectHours).toEqual([fixtureProduct.handle]);
    expect(isPublicationReady(report)).toBe(false);
  });

  it("requires copy, image, and commercial-publication evidence for readiness", () => {
    const incomplete = auditCatalog([fixtureProduct], {
      schemaVersion: 1,
      records: [{ ...completePermission, scopes: ["copy", "image"] }],
    });
    const complete = auditCatalog([fixtureProduct], {
      schemaVersion: 1,
      records: [completePermission],
    });

    expect(incomplete.pendingRights).toEqual([fixtureProduct.handle]);
    expect(isPublicationReady(incomplete)).toBe(false);
    expect(complete.pendingRights).toEqual([]);
    expect(isPublicationReady(complete)).toBe(true);
  });

  it("reports malformed and unknown permission records without approving products", () => {
    const report = auditCatalog([fixtureProduct], {
      schemaVersion: 1,
      records: [
        { ...completePermission, reviewedAt: "not-a-date" },
        { ...completePermission, handle: "unknown-product" },
      ],
    });

    expect(report.invalidPermissionRecords).toEqual(["crochet-fixture", "unknown-product"]);
    expect(report.pendingRights).toEqual([fixtureProduct.handle]);
    expect(isPublicationReady(report)).toBe(false);
  });

  it("reports a missing description separately and keeps output deterministic", () => {
    const second = {
      ...fixtureProduct,
      handle: "crochet-second",
      tagline: "",
      description: "",
      materials: ["Verified yarn"],
      includes: ["Verified instructions"],
      skillLevel: "beginner",
      projectHours: "2 hours",
    };

    const report = auditCatalog([second, fixtureProduct], { schemaVersion: 1, records: [] });

    expect(report.pendingRights).toEqual(["crochet-fixture", "crochet-second"]);
    expect(report.missingDescription).toEqual(["crochet-second"]);
    expect(report.truncatedCopy).toEqual(["crochet-fixture"]);
  });

  it("detects a hard-capped summary that ends mid-word", () => {
    const clipped = {
      ...fixtureProduct,
      tagline: `${"A".repeat(179)}n`,
      description: "A complete description.",
    };

    const report = auditCatalog([clipped], { schemaVersion: 1, records: [] });

    expect(report.truncatedCopy).toEqual([fixtureProduct.handle]);
  });

  it("measures reviewed facts while preserving pending permission status", () => {
    const report = auditCatalog([fixtureProduct], { schemaVersion: 1, records: [] }, {
      schemaVersion: 1,
      records: [{
        handle: fixtureProduct.handle,
        sourceUrl: fixtureProduct.source.pageUrl,
        verifiedAt: "2026-07-15T00:00:00.000Z",
        description: "A complete reviewed description.",
        tagline: "A complete reviewed description.",
        skillLevel: "beginner",
        projectHours: "2 hours",
        materials: ["Cotton yarn"],
        includes: ["Instructions"],
      }],
    });

    expect(report.pendingRights).toEqual([fixtureProduct.handle]);
    expect(report.truncatedCopy).toEqual([]);
    expect(report.missingMaterials).toEqual([]);
    expect(report.missingIncludes).toEqual([]);
    expect(report.missingSkillLevel).toEqual([]);
    expect(report.missingProjectHours).toEqual([]);
  });
});
