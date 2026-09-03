const META_FIELDS = new Set(["handle", "sourceUrl", "verifiedAt"]);
const FACT_FIELDS = new Set(["description", "tagline", "skillLevel", "projectHours", "materials", "includes"]);
const SKILL_LEVELS = new Set(["beginner", "confident-beginner", "intermediate"]);

function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isIsoDate(value) {
  if (!hasText(value)) return false;
  const parsed = new Date(value);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString() === value;
}

function isTextList(value) {
  return Array.isArray(value)
    && value.length > 0
    && value.every(hasText)
    && new Set(value.map((item) => item.trim().toLowerCase())).size === value.length;
}

export function validateCatalogFactOverrides(products, ledger) {
  if (ledger?.schemaVersion !== 1 || !Array.isArray(ledger.records)) {
    throw new Error("Catalog fact overrides must use schemaVersion 1 and a records array.");
  }

  const productsByHandle = new Map(products.map((product) => [product.handle, product]));
  const seenHandles = new Set();

  for (const record of ledger.records) {
    if (!record || typeof record !== "object" || Array.isArray(record)) {
      throw new Error("Catalog fact records must be objects.");
    }
    const unsupported = Object.keys(record).filter((key) => !META_FIELDS.has(key) && !FACT_FIELDS.has(key));
    if (unsupported.length > 0) {
      throw new Error(`Unsupported catalog fact fields for ${record.handle ?? "unknown"}: ${unsupported.join(", ")}`);
    }
    if (!hasText(record.handle) || seenHandles.has(record.handle)) {
      throw new Error(`Duplicate or missing catalog fact handle: ${record.handle ?? "unknown"}`);
    }
    seenHandles.add(record.handle);

    const product = productsByHandle.get(record.handle);
    if (!product) throw new Error(`Unknown catalog fact handle: ${record.handle}`);
    if (record.sourceUrl !== product.source?.pageUrl) {
      throw new Error(`Catalog fact source mismatch: ${record.handle}`);
    }
    if (!isIsoDate(record.verifiedAt)) {
      throw new Error(`Invalid catalog fact verification date: ${record.handle}`);
    }

    const populatedFacts = [...FACT_FIELDS].filter((field) => record[field] !== undefined);
    if (populatedFacts.length === 0) throw new Error(`Catalog fact record has no facts: ${record.handle}`);
    for (const field of ["description", "tagline", "projectHours"]) {
      if (record[field] !== undefined && !hasText(record[field])) {
        throw new Error(`Invalid ${field} fact: ${record.handle}`);
      }
    }
    if (record.skillLevel !== undefined && !SKILL_LEVELS.has(record.skillLevel)) {
      throw new Error(`Invalid skillLevel fact: ${record.handle}`);
    }
    for (const field of ["materials", "includes"]) {
      if (record[field] !== undefined && !isTextList(record[field])) {
        throw new Error(`Invalid ${field} fact list: ${record.handle}`);
      }
    }
  }

  return true;
}

export function applyCatalogFactOverrides(products, ledger) {
  validateCatalogFactOverrides(products, ledger);
  const recordsByHandle = new Map(ledger.records.map((record) => [record.handle, record]));

  return products.map((product) => {
    const record = recordsByHandle.get(product.handle);
    if (!record) return product;
    const facts = {};
    for (const field of FACT_FIELDS) {
      if (record[field] !== undefined) {
        facts[field] = Array.isArray(record[field]) ? [...record[field]] : record[field];
      }
    }
    return { ...product, ...facts };
  });
}
