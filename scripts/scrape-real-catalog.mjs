#!/usr/bin/env node
import { createHash } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { gunzipSync } from "node:zlib";
import path from "node:path";
import imageSize from "next/dist/compiled/image-size/index.js";

const root = process.cwd();
const imageDir = path.join(root, "public", "images", "products");
const dataDir = path.join(root, "data", "scraped");
const catalogPath = path.join(root, "src", "data", "real-catalog.json");
await mkdir(imageDir, { recursive: true });
await mkdir(dataDir, { recursive: true });
await mkdir(path.dirname(catalogPath), { recursive: true });

const fetchedAt = new Date().toISOString();
const execFileAsync = promisify(execFile);
const audit = { generatedAt: fetchedAt, status: "pending-license", accepted: [], rejected: [], sources: [] };
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const absolutize = (value, origin) => new URL(value, origin).href.replace(/^http:/, "https:");
const stripHtml = (value = "") => value.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function fetchBuffer(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(60_000),
    headers: { accept: "*/*" },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

async function fetchText(url) {
  const buffer = await fetchBuffer(url);
  return url.endsWith(".gz") ? gunzipSync(buffer).toString("utf8") : buffer.toString("utf8");
}

function locs(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/gi)].map((match) => match[1].replace(/&amp;/g, "&"));
}

function extractProduct(html) {
  const meta = (property) => html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`, "i"))?.[1]
    ?? html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${property}["']`, "i"))?.[1];
  const blocks = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const block of blocks) {
    try {
      const parsed = JSON.parse(block[1]);
      const values = Array.isArray(parsed) ? parsed : parsed["@graph"] ?? [parsed];
      const product = values.find((value) => value?.["@type"] === "Product" || value?.["@type"]?.includes?.("Product"));
      if (product) return {
        ...product,
        description: product.description ?? meta("og:description") ?? meta("description"),
      };
    } catch {}
  }
  const reactDataMatch = html.match(/window\.reactData\s*=\s*(\{[\s\S]*?\})\s*<\/script>/i);
  if (reactDataMatch) {
    try {
      const data = JSON.parse(reactDataMatch[1]).productData;
      const variant = data?.variants?.find((item) => item.inStock) ?? data?.variants?.[0];
      const analyticsPrice = Number(html.match(/"affiliation":"DMC"[^}]*"price":([0-9.]+)/i)?.[1]);
      if (variant) return {
        "@type": "Product",
        name: meta("og:title"),
        description: meta("og:description") ?? meta("description"),
        image: meta("og:image"),
        sku: variant.sku ?? data?.masterVariant?.sku,
        offers: { price: variant.rawDiscountedAmount ?? variant.rawAmount ?? (Number.isFinite(analyticsPrice) ? analyticsPrice : null), priceCurrency: variant.currency ?? "USD", sku: variant.sku, availability: variant.inStock ? "InStock" : "OutOfStock" },
      };
    } catch {}
  }
  return null;
}

function productOffer(raw) {
  const offers = Array.isArray(raw.offers) ? raw.offers : raw.offers ? [raw.offers] : [];
  return offers.find((offer) => Number.isFinite(Number(offer?.price ?? offer?.lowPrice ?? offer?.priceSpecification?.price ?? offer?.priceSpecification?.minPrice))) ?? null;
}

function imageCandidates(raw, html, origin) {
  const rawImages = Array.isArray(raw.image) ? raw.image : raw.image ? [raw.image] : [];
  const normalized = rawImages.map((image) => typeof image === "string" ? image : image?.url).filter(Boolean);
  for (const match of html.matchAll(/<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/gi)) normalized.push(match[1]);
  return [...new Set(normalized.map((value) => absolutize(value, origin)))];
}

async function downloadBestImage(urls, fileStem) {
  const failures = [];
  for (const url of urls.slice(0, 8)) {
    try {
      const cleanUrl = url.replace(/([?&])width=\d+/i, "$1width=2400").replace(/([?&])_?width=\d+/i, "$1width=2400");
      const tempPath = path.join(dataDir, `${fileStem}.download`);
      await execFileAsync("curl.exe", ["-L", "--fail", "--silent", "--show-error", "--max-time", "60", "-o", tempPath, cleanUrl], { timeout: 65_000 });
      const buffer = await readFile(tempPath);
      await unlink(tempPath).catch(() => {});
      const dimensions = imageSize(buffer);
      if (!dimensions.width || !dimensions.height || dimensions.width < 1200 || dimensions.height < 1200) continue;
      const type = dimensions.type === "png" ? "png" : dimensions.type === "webp" ? "webp" : "jpg";
      const filename = `${fileStem}.${type}`;
      await writeFile(path.join(imageDir, filename), buffer);
      return { path: `/images/products/${filename}`, width: dimensions.width, height: dimensions.height, sourceUrl: cleanUrl };
    } catch (error) { failures.push(error instanceof Error ? error.message : String(error)); }
  }
  throw new Error(`No watermark-free candidate image at least 1200×1200 (${urls.length} candidates; ${failures.join(" | ")})`);
}

async function robotsAllows(origin, pageUrl) {
  const text = await fetchText(`${origin}/robots.txt`);
  const pathname = new URL(pageUrl).pathname;
  const generic = text.split(/user-agent:/i).find((block) => block.trim().startsWith("*")) ?? text;
  const rules = [...generic.matchAll(/^\s*disallow:\s*([^#\r\n]*)/gim)].map((match) => match[1].trim()).filter(Boolean);
  return !rules.some((rule) => !rule.includes("*") && pathname.startsWith(rule));
}

async function sitemapUrls(url) {
  return locs(await fetchText(url));
}

const sources = [
  {
    category: "crochet",
    label: "Crochet",
    origin: "https://www.dmc.com",
    collectionUrl: "https://www.dmc.com/US/en/kits/kits-by-craft/crochet",
    licenseUrl: "https://www.dmc.com/GB/en-GB/dmc-affiliate",
    discover: async () => (await sitemapUrls("https://quilt-public-production.s3.eu-west-1.amazonaws.com/sitemaps/US/sitemap.xml.gz"))
      .map((url) => url.startsWith("http") ? url : `https://${url}`)
      .filter((url) => url.includes("/US/en/products/") && /crochet/i.test(url)),
    accepts: (raw, url) => /crochet/i.test(`${raw.name ?? ""} ${raw.description ?? ""} ${url}`),
  },
  {
    category: "embroidery",
    label: "Embroidery",
    origin: "https://www.dmc.com",
    collectionUrl: "https://www.dmc.com/US/en/kits/kits-by-craft/embroidery",
    licenseUrl: "https://www.dmc.com/GB/en-GB/dmc-affiliate",
    discover: async () => (await sitemapUrls("https://quilt-public-production.s3.eu-west-1.amazonaws.com/sitemaps/US/sitemap.xml.gz"))
      .map((url) => url.startsWith("http") ? url : `https://${url}`)
      .filter((url) => url.includes("/US/en/products/") && /embroidery/i.test(url) && /kit/i.test(url)),
    accepts: (raw) => /embroidery/i.test(`${raw.name ?? ""} ${raw.description ?? ""}`),
  },
  {
    category: "painting",
    label: "Painting",
    origin: "https://lightwish.com",
    collectionUrl: "https://lightwish.com/collections/watercolor",
    licenseUrl: "https://lightwish.com/en-gb/pages/affiliate",
    discover: async () => (await sitemapUrls("https://lightwish.com/sitemap_products_1.xml?from=7819842060503&to=9306275578071"))
      .filter((url) => url.includes("/products/") && /(watercolor|watercolour|painting|paint-set|paint-kit)/i.test(url)),
    accepts: (raw) => /(watercolor|painting)/i.test(`${raw.name ?? ""} ${raw.description ?? ""}`),
  },
  {
    category: "clay",
    label: "Clay Craft",
    origin: "https://sculpd.com",
    collectionUrl: "https://sculpd.com/collections/beginner-crafters",
    licenseUrl: "https://sculpd.com/pages/affiliate-terms-and-conditions",
    discover: async () => (await sitemapUrls("https://sculpd.com/sitemap_products_1.xml?from=4720163356702&to=8831226671198"))
      .filter((url) => url.includes("/products/") && !/(kids|gift-card|canvas-painting)/i.test(url)),
    accepts: (raw) => /(clay|pottery|ceramic|sculpt)/i.test(`${raw.name ?? ""} ${raw.description ?? ""}`),
  },
  {
    category: "clay",
    label: "Clay Craft",
    origin: "https://sundayandclay.com",
    collectionUrl: "https://sundayandclay.com/collections/clay-kits",
    licenseUrl: "https://sundayandclay.com/policies/terms-of-service",
    discover: async () => (await sitemapUrls("https://sundayandclay.com/sitemap_products_1.xml?from=8273748295906&to=9199146238178"))
      .filter((url) => url.includes("/products/") && !/(gift-card|workshop)/i.test(url)),
    accepts: (raw) => /(clay|pottery|ceramic|sculpt)/i.test(`${raw.name ?? ""} ${raw.description ?? ""}`),
  },
  {
    category: "clay",
    label: "Clay Craft",
    origin: "https://nirii.co",
    collectionUrl: "https://nirii.co/collections/all",
    licenseUrl: "https://nirii.co/policies/terms-of-service",
    discover: async () => (await sitemapUrls("https://nirii.co/sitemap_products_1.xml?from=10257819828513&to=10383959884065"))
      .filter((url) => url.includes("/products/")),
    accepts: (raw) => /(clay|pottery|ceramic|sculpt)/i.test(`${raw.name ?? ""} ${raw.description ?? ""}`),
  },
  {
    category: "bookbinding",
    label: "Bookbinding",
    origin: "https://www.talasonline.com",
    collectionUrl: "https://www.talasonline.com/tools-and-equipment/bookbinding",
    licenseUrl: "https://www.talasonline.com/about-us",
    discover: async () => (await sitemapUrls("https://www.talasonline.com/sitemap_www.talasonline.com_1783760402_1.xml"))
      .filter((url) => /(bookbind|book-bind|bone-folder|paper-folder|binding-thread|book-cloth|binders-board|book-sewing|sewing-frame|finishing-press|book-press|bookbinding-awl)/i.test(url)),
    accepts: (raw, url) => /(bookbind|book bind|bone folder|binding thread|book cloth|binder.s board|book sewing|sewing frame|finishing press|book press|bookbinding awl)/i.test(`${raw.name ?? ""} ${raw.description ?? ""} ${url}`),
  },
];

const resume = process.argv.includes("--resume");
let products = resume
  ? JSON.parse(await readFile(catalogPath, "utf8").catch(() => "[]"))
  : [];
if (process.argv.includes("--refresh-clay")) {
  products = products.filter((product) => product.category !== "clay" || !product.source.pageUrl.includes("sundayandclay.com"));
}
if (resume) {
  audit.accepted.push(...products.map((product) => ({
    category: product.category,
    sku: product.variants[0].sku,
    title: product.title,
    pageUrl: product.source.pageUrl,
    image: product.source.imageUrl,
    width: product.imageWidth,
    height: product.imageHeight,
  })));
}
for (const source of sources) {
  audit.sources.push({ category: source.category, origin: source.origin, collectionUrl: source.collectionUrl, licenseUrl: source.licenseUrl, status: "pending-license" });
  if (products.filter((product) => product.category === source.category).length >= 20) {
    console.log(`[${source.category}] already complete`);
    continue;
  }
  const candidates = await source.discover();
  console.log(`[${source.category}] discovered ${candidates.length} candidates`);
  for (const pageUrl of candidates) {
    if (products.filter((product) => product.category === source.category).length >= 20) break;
    if (products.some((product) => product.source.pageUrl === pageUrl)) continue;
    try {
      if (!(await robotsAllows(source.origin, pageUrl))) throw new Error("robots.txt does not allow this path");
      await delay(400);
      const html = await fetchText(pageUrl);
      const raw = extractProduct(html);
      if (!raw) throw new Error("No Product JSON-LD");
      if (!source.accepts(raw, pageUrl)) throw new Error("Product does not match category");
      const offer = productOffer(raw);
      const price = Number(offer?.price ?? offer?.lowPrice ?? offer?.priceSpecification?.price ?? offer?.priceSpecification?.minPrice);
      if (!Number.isFinite(price) || price < 0) throw new Error(`Missing current price: ${JSON.stringify(raw.offers)}`);
      const title = stripHtml(raw.name);
      if (/\b(kids?|children|child)\b/i.test(`${title} ${stripHtml(raw.description)}`)) throw new Error("Child-oriented product is outside the adult catalog");
      const handle = `${source.category}-${slugify(title)}`.slice(0, 90);
      const image = await downloadBestImage(imageCandidates(raw, html, source.origin), handle);
      const sku = String(offer?.sku ?? raw.sku ?? `${source.category}-${createHash("sha1").update(pageUrl).digest("hex").slice(0, 10)}`);
      if (products.some((item) => item.variants[0].sku === sku || (item.category === source.category && item.title === title))) throw new Error("Duplicate SKU or title");
      const product = {
        id: `${source.category}-${products.filter((item) => item.category === source.category).length + 1}`,
        handle,
        title,
        tagline: stripHtml(raw.description).slice(0, 180),
        description: stripHtml(raw.description),
        category: source.category,
        categoryLabel: source.label,
        skillLevel: "beginner",
        projectHours: "See maker guidance",
        materials: [],
        includes: [],
        image: image.path,
        imageWidth: image.width,
        imageHeight: image.height,
        imageAlt: `${title} product kit`,
        colors: [],
        rating: 0,
        reviewCount: 0,
        featured: products.filter((item) => item.category === source.category).length === 0,
        variants: [{
          id: `variant-${sku}`,
          sku,
          title: "Default",
          price: { amount: price, currencyCode: String(offer?.priceCurrency ?? "USD") },
          selectedOptions: {},
          availableForSale: !/OutOfStock/i.test(String(offer?.availability ?? "")),
        }],
        source: {
          type: "scraped-pending-license",
          license: "Pending commercial-use approval before launch",
          pageUrl,
          imageUrl: image.sourceUrl,
          licenseUrl: source.licenseUrl,
          fetchedAt,
        },
      };
      products.push(product);
      audit.accepted.push({ category: source.category, sku, title, pageUrl, image: image.sourceUrl, width: image.width, height: image.height });
      console.log(`[${source.category}] accepted ${products.filter((item) => item.category === source.category).length}/20: ${title}`);
    } catch (error) {
      audit.rejected.push({ category: source.category, pageUrl, reason: error instanceof Error ? error.message : String(error) });
      console.log(`[${source.category}] rejected: ${pageUrl} — ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

const counts = Object.fromEntries(sources.map((source) => [source.category, products.filter((product) => product.category === source.category).length]));
for (const [index, product] of products.entries()) {
  product.id = `${product.category}-${products.slice(0, index + 1).filter((item) => item.category === product.category).length}`;
  const skillText = `${product.title} ${product.description}`;
  product.skillLevel = /\b(intermediate|advanced)\b/i.test(skillText)
    ? "intermediate"
    : /\b(easy|beginner|starter|introduction|introductory)\b/i.test(skillText)
      ? "beginner"
      : "not-specified";
  product.projectHours = "Not specified";
  product.imageAlt = product.title;
}
await writeFile(catalogPath, JSON.stringify(products, null, 2));
await writeFile(path.join(dataDir, "license-audit.json"), JSON.stringify({ ...audit, counts }, null, 2));
console.log(JSON.stringify({ imported: products.length, counts, rejected: audit.rejected.length, catalogPath }, null, 2));
if (Object.values(counts).some((count) => count < 20)) process.exitCode = 1;
