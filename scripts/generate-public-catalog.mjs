import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import rawCatalog from "../src/data/real-catalog.json" with { type: "json" };
import factOverrides from "../config/catalog-fact-overrides.json" with { type: "json" };
import priceOverrides from "../config/catalog-price-overrides.json" with { type: "json" };
import { applyCatalogFactOverrides } from "./catalog-facts.mjs";

const APPROVED_OVERRIDE_COUNT = 15;

export function buildPublicCatalog(products = rawCatalog, overrides = priceOverrides, facts = factOverrides) {
  if (overrides.length !== APPROVED_OVERRIDE_COUNT) {
    throw new Error(`Expected ${APPROVED_OVERRIDE_COUNT} catalog price overrides.`);
  }

  const effectiveProducts = applyCatalogFactOverrides(products, facts);
  const sourceVariants = effectiveProducts.flatMap((product) => product.variants);
  const sourceCounts = new Map();
  for (const variant of sourceVariants) {
    sourceCounts.set(variant.id, (sourceCounts.get(variant.id) ?? 0) + 1);
  }

  const byId = new Map();
  for (const override of overrides) {
    if (byId.has(override.variantId)) throw new Error(`Duplicate override: ${override.variantId}`);
    if (!Number.isFinite(override.price.amount) || override.price.amount < 0 || override.price.currencyCode !== "USD") {
      throw new Error(`Invalid override price: ${override.variantId}`);
    }
    const source = sourceVariants.find((variant) => variant.id === override.variantId);
    if (!source) throw new Error(`Unknown override variant: ${override.variantId}`);
    if (sourceCounts.get(override.variantId) !== 1) throw new Error(`Non-unique source variant: ${override.variantId}`);
    if (source.sku !== override.expectedSku) throw new Error(`SKU mismatch: ${override.variantId}`);
    if (source.price.amount !== 0 || source.price.currencyCode !== "USD") {
      throw new Error(`Source price is no longer zero USD: ${override.variantId}`);
    }
    byId.set(override.variantId, override);
  }

  return effectiveProducts.map((raw) => ({
    id: raw.id,
    handle: raw.handle,
    title: raw.title,
    ...(raw.brand ? { brand: raw.brand } : {}),
    ...(raw.tagline ? { tagline: raw.tagline } : {}),
    description: raw.description,
    category: raw.category,
    categoryLabel: raw.categoryLabel,
    ...(raw.skillLevel !== "not-specified" ? { skillLevel: raw.skillLevel } : {}),
    ...(raw.projectHours !== "Not specified" ? { projectHours: raw.projectHours } : {}),
    ...(raw.materials?.length ? { materials: raw.materials } : {}),
    ...(raw.includes?.length ? { includes: raw.includes } : {}),
    image: raw.image,
    imageWidth: raw.imageWidth,
    imageHeight: raw.imageHeight,
    imageAlt: raw.imageAlt,
    ...(raw.colors?.length ? { colors: raw.colors } : {}),
    featured: raw.featured,
    availability: raw.variants.some((variant) => variant.availableForSale) ? "available" : "unavailable",
    variants: raw.variants.map((variant) => {
      const override = byId.get(variant.id);
      return override ? { ...variant, price: { ...override.price } } : variant;
    }),
  }));
}

const scriptPath = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === scriptPath) {
  const outputPath = path.resolve(path.dirname(scriptPath), "../src/data/public-catalog.json");
  await writeFile(outputPath, `${JSON.stringify(buildPublicCatalog(), null, 2)}\n`, "utf8");
  console.log(`Generated ${buildPublicCatalog().length} visitor-safe catalog products.`);
}
