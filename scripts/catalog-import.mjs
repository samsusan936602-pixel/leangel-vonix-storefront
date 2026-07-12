#!/usr/bin/env node
/**
 * License-first catalog importer.
 * Usage: node scripts/catalog-import.mjs config/catalog-sources.example.json
 *
 * It only requests allowlisted origins with an explicit commercial-use license URL,
 * respects robots.txt, rate limits every source, extracts Product JSON-LD, and writes
 * normalized output plus a rejection/audit report. It never removes watermarks.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";

const configPath = process.argv[2];
if (!configPath) throw new Error("Pass a source config path, e.g. config/catalog-sources.example.json");
const config = JSON.parse(await readFile(configPath, "utf8"));
const outputDir = path.resolve(config.outputDir ?? "data/imported");
await mkdir(outputDir, { recursive: true });

const audit = { generatedAt: new Date().toISOString(), accepted: [], rejected: [], sources: [] };
const products = [];

function assertSource(source) {
  const origin = new URL(source.origin).origin;
  if (origin !== source.origin) throw new Error(`Origin must not include a path: ${source.origin}`);
  if (!source.licenseUrl || !/^https:\/\//.test(source.licenseUrl)) throw new Error(`Missing HTTPS license URL for ${origin}`);
  if (!source.commercialReuseConfirmed) throw new Error(`Commercial reuse is not confirmed for ${origin}`);
  if (!Array.isArray(source.productUrls) || source.productUrls.length === 0) throw new Error(`No product URLs for ${origin}`);
}

async function robotsAllows(source, target) {
  const response = await fetch(`${source.origin}/robots.txt`, { headers: { "user-agent": config.userAgent } });
  if (!response.ok) return false;
  const text = await response.text();
  const pathname = new URL(target).pathname;
  const disallowed = text.split(/\r?\n/).map((line) => line.trim()).filter((line) => /^disallow:/i.test(line)).map((line) => line.split(":").slice(1).join(":").trim()).filter(Boolean);
  return !disallowed.some((rule) => pathname.startsWith(rule));
}

function extractJsonLd(html) {
  const blocks = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  return blocks.flatMap((match) => {
    try { const value = JSON.parse(match[1]); return Array.isArray(value) ? value : value["@graph"] ?? [value]; }
    catch { return []; }
  }).filter((value) => value?.["@type"] === "Product");
}

function normalizeProduct(raw, source, pageUrl) {
  const offer = Array.isArray(raw.offers) ? raw.offers[0] : raw.offers;
  const images = (Array.isArray(raw.image) ? raw.image : [raw.image]).filter((item) => typeof item === "string" && /^https:\/\//.test(item));
  if (!raw.name || !offer?.price || !offer?.sku || images.length === 0) throw new Error("Missing name, price, SKU, or HTTPS image");
  const sku = String(offer.sku).trim();
  return {
    sku,
    title: String(raw.name).trim(),
    description: String(raw.description ?? "").trim(),
    price: Number(offer.price),
    currencyCode: offer.priceCurrency ?? "USD",
    images,
    availability: offer.availability ?? null,
    source: {
      pageUrl,
      origin: source.origin,
      licenseUrl: source.licenseUrl,
      licenseName: source.licenseName,
      attribution: source.attribution ?? null,
      fetchedAt: new Date().toISOString(),
    },
  };
}

for (const source of config.sources) {
  assertSource(source);
  audit.sources.push({ origin: source.origin, licenseUrl: source.licenseUrl, commercialReuseConfirmed: true });
  for (const pageUrl of source.productUrls) {
    try {
      if (new URL(pageUrl).origin !== source.origin) throw new Error("Product URL is outside the allowlisted origin");
      if (!(await robotsAllows(source, pageUrl))) throw new Error("robots.txt does not allow this path");
      await new Promise((resolve) => setTimeout(resolve, Math.max(source.delayMs ?? 1500, 1000)));
      const response = await fetch(pageUrl, { headers: { "user-agent": config.userAgent, accept: "text/html" } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const html = await response.text();
      const extracted = extractJsonLd(html);
      if (!extracted.length) throw new Error("No Product JSON-LD found");
      for (const raw of extracted) {
        const product = normalizeProduct(raw, source, pageUrl);
        if (products.some((item) => item.sku === product.sku)) throw new Error(`Duplicate SKU ${product.sku}`);
        products.push(product);
        audit.accepted.push({ sku: product.sku, pageUrl, hash: createHash("sha256").update(JSON.stringify(product)).digest("hex") });
      }
    } catch (error) {
      audit.rejected.push({ pageUrl, reason: error instanceof Error ? error.message : String(error) });
    }
  }
}

await writeFile(path.join(outputDir, "products.json"), JSON.stringify(products, null, 2));
await writeFile(path.join(outputDir, "license-audit.json"), JSON.stringify(audit, null, 2));
console.log(`Imported ${products.length} products; rejected ${audit.rejected.length}. Audit: ${path.join(outputDir, "license-audit.json")}`);
