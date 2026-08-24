import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { applyCatalogFactOverrides } from "./catalog-facts.mjs";

const REQUIRED_SCOPES = ["copy", "image", "commercial-publication"];

function uniqueSorted(values) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isIsoDate(value) {
  if (!hasText(value)) return false;
  const parsed = new Date(value);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString() === value;
}

function isValidPermissionRecord(record, knownHandles) {
  return record
    && hasText(record.handle)
    && knownHandles.has(record.handle)
    && Array.isArray(record.scopes)
    && REQUIRED_SCOPES.every((scope) => record.scopes.includes(scope))
    && hasText(record.evidenceReference)
    && hasText(record.reviewedBy)
    && isIsoDate(record.reviewedAt);
}

function isTruncated(value) {
  if (!hasText(value)) return false;
  const trimmed = value.trim();
  return trimmed.endsWith("...")
    || trimmed.endsWith("…")
    || (trimmed.length === 180 && !/[.!?]["')\]]?$/u.test(trimmed));
}

export function auditCatalog(products, ledger, factLedger) {
  const effectiveProducts = factLedger ? applyCatalogFactOverrides(products, factLedger) : products;
  const orderedProducts = [...effectiveProducts].sort((a, b) => a.handle.localeCompare(b.handle));
  const handles = new Set(orderedProducts.map((product) => product.handle));
  const records = ledger?.schemaVersion === 1 && Array.isArray(ledger.records) ? ledger.records : [];
  const invalidPermissionRecords = records
    .filter((record) => !isValidPermissionRecord(record, handles))
    .map((record, index) => hasText(record?.handle) ? record.handle : `record-${index + 1}`);
  const validHandles = new Set(records
    .filter((record) => isValidPermissionRecord(record, handles))
    .map((record) => record.handle));

  const report = {
    products: orderedProducts.length,
    pendingRights: [],
    truncatedCopy: [],
    missingDescription: [],
    missingMaterials: [],
    missingIncludes: [],
    missingSkillLevel: [],
    missingProjectHours: [],
    invalidPermissionRecords: uniqueSorted(invalidPermissionRecords),
  };

  for (const product of orderedProducts) {
    if (!validHandles.has(product.handle)) report.pendingRights.push(product.handle);
    if (isTruncated(product.description) || isTruncated(product.tagline)) report.truncatedCopy.push(product.handle);
    if (!hasText(product.description) && !hasText(product.tagline)) report.missingDescription.push(product.handle);
    if (!Array.isArray(product.materials) || product.materials.length === 0) report.missingMaterials.push(product.handle);
    if (!Array.isArray(product.includes) || product.includes.length === 0) report.missingIncludes.push(product.handle);
    if (!hasText(product.skillLevel) || product.skillLevel === "not-specified") report.missingSkillLevel.push(product.handle);
    if (!hasText(product.projectHours) || product.projectHours.trim().toLowerCase() === "not specified") {
      report.missingProjectHours.push(product.handle);
    }
  }

  return report;
}

export function isPublicationReady(report) {
  return report.products > 0
    && report.pendingRights.length === 0
    && report.invalidPermissionRecords.length === 0;
}

function printHumanReport(report) {
  const rows = [
    ["Products", report.products],
    ["Pending commercial-use rights", report.pendingRights.length],
    ["Truncated copy", report.truncatedCopy.length],
    ["Missing descriptions", report.missingDescription.length],
    ["Missing verified materials", report.missingMaterials.length],
    ["Missing verified includes", report.missingIncludes.length],
    ["Missing skill levels", report.missingSkillLevel.length],
    ["Missing project times", report.missingProjectHours.length],
    ["Invalid permission records", report.invalidPermissionRecords.length],
  ];
  console.log("LEANGEL VONIX catalog rights and content audit");
  for (const [label, count] of rows) console.log(`${label}: ${count}`);
  console.log(`Publication ready: ${isPublicationReady(report) ? "yes" : "no"}`);
}

async function runCli() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const [catalogSource, ledgerSource, factSource] = await Promise.all([
    readFile(path.join(root, "src/data/real-catalog.json"), "utf8"),
    readFile(path.join(root, "config/catalog-permissions.json"), "utf8"),
    readFile(path.join(root, "config/catalog-fact-overrides.json"), "utf8"),
  ]);
  const report = auditCatalog(JSON.parse(catalogSource), JSON.parse(ledgerSource), JSON.parse(factSource));
  const json = process.argv.includes("--format=json");
  if (json) console.log(JSON.stringify(report, null, 2));
  else printHumanReport(report);
  if (process.argv.includes("--require-publication-ready") && !isPublicationReady(report)) {
    if (!json) console.error(`Publication blocked: ${report.pendingRights.length} product permissions remain pending.`);
    process.exitCode = 1;
  }
}

const invokedPath = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : "";
if (import.meta.url === invokedPath) {
  runCli().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
