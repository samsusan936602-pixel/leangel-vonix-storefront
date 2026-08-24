import { copyFileSync, mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { basename, extname, join } from "node:path";

const root = process.cwd();
const sourceDir = join(root, "test-results", "import-sources");
const stagingPath = join(root, "scripts", "data", "real-products-staging.json");
const imageDir = join(root, "public", "images", "imported");
const catalogPath = join(root, "src", "lib", "catalog.ts");
const capturedAt = "2026-07-07";

mkdirSync(join(root, "scripts", "data"), { recursive: true });
mkdirSync(imageDir, { recursive: true });

function readJson(file) {
  return JSON.parse(readFileSync(join(sourceDir, file), "utf8").replace(/^\uFEFF/, ""));
}

async function readSelkirkBall() {
  const file = join(sourceDir, "selkirk-pro-s1-pickleballs.json");
  if (!existsSync(file)) {
    const response = await fetch("https://www.selkirk.com/products/pro-s1-pickleballs.json");
    if (!response.ok) throw new Error(`Failed to fetch Selkirk Pro S1: ${response.status}`);
    writeFileSync(file, await response.text());
  }
  return JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, "")).product;
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const publicNames = {
  Paddles: [
    "Carbon Rally Pro Paddle",
    "Tempo Foam Edge Paddle",
    "Kitchen Reset 16 Paddle",
    "Baseline Drive Carbon Paddle",
    "Third Shot Tempo Paddle",
    "Net Rush Elongated Paddle",
    "Quiet Hands Control Paddle",
    "Doubles Lab Hybrid Paddle",
    "Spin Window Carbon Paddle",
    "Court Voltage Power Paddle",
    "Sunday Ladder Paddle",
    "Carbon Flex Team Paddle"
  ],
  Balls: [
    "Signal 40 Outdoor Balls",
    "Club Night Lime Balls",
    "Rally Orange Outdoor Balls",
    "Drill Bucket Refill Balls",
    "Cold Morning Practice Balls",
    "Open Play Rotation Balls",
    "Back Fence Ball Pack",
    "Tournament Prep Practice Balls"
  ],
  Bags: [
    "Baseline Sling Bag",
    "Weekend Court Bag",
    "Doubles Session Duffel",
    "Carbon Panel Backpack",
    "Warmup Sling Pack",
    "Recovery Court Tote",
    "Club Locker Backpack",
    "Sideline Cooler Carry"
  ],
  "Court Essentials": [
    "Tack Overgrip Set",
    "Edge Guard Tape Kit",
    "Clear Edge Shield Roll",
    "Paddle Cover Sleeve",
    "Ridge Replacement Grip",
    "Feel Control Grip",
    "Premium Overgrip Pack",
    "Neoprene Paddle Cover",
    "Universal Paddle Jacket",
    "Dry Wristband Pair",
    "Small Court Towel",
    "Large Court Towel"
  ],
  "Training Kits": [
    "Compact Dink Net",
    "Symmetry Practice Net",
    "Elemental Court Net",
    "Club Court Net",
    "Pro Court Net",
    "Ball Caddy Station",
    "Barrier Flex Pack",
    "Champion Paddle Pack"
  ],
  Apparel: [
    "Courtline Performance Tee",
    "Hybrid Short Sleeve Shirt",
    "Five Inch Woven Short",
    "Club Court Polo",
    "Ribbed Warmup Jacket",
    "Ribbed Recovery Jogger",
    "Quarter Zip Pullover",
    "Court Long Sleeve",
    "Fleece Graphic Crew",
    "Graphic Fleece Hoodie",
    "Unisex Fleece Hoodie",
    "Fleece Travel Pant"
  ]
};

const imagePrefixes = {
  Paddles: "pdl",
  Balls: "ball",
  Bags: "bag",
  "Court Essentials": "ess",
  "Training Kits": "kit",
  Apparel: "app"
};

const publicTaglines = {
  Paddles: "Carbon-tech feel with a stable sweet spot for fast exchanges.",
  Balls: "High-visibility practice inventory for steady open-play rotation.",
  Bags: "Organized court carry for paddles, layers, balls, and small essentials.",
  "Court Essentials": "Small gear that keeps handles fresh, protected, and ready.",
  "Training Kits": "Practice equipment for cleaner reps, setup, and club sessions.",
  Apparel: "Court-ready layers built for movement, travel, and repeat sessions."
};

const publicDescriptions = {
  Paddles:
    "Built for controlled resets, quick counters, and confident baseline drives. Choose thickness, color, or feel options where available, then match the paddle to your preferred pace.",
  Balls:
    "Designed for visible flight, repeat drills, and weekly court rotation. Pack options scale for casual games, practice groups, and tournament prep.",
  Bags:
    "Structured storage keeps paddles, apparel, hydration, and accessories separated so court days stay organized from warmup to post-match.",
  "Court Essentials":
    "Keep the small details dialed: grip feel, paddle protection, sweat control, and sideline readiness without adding unnecessary bulk.",
  "Training Kits":
    "Build a repeatable practice setup for dinks, resets, partner reps, and club-night organization. Larger kits support more players and more court time.",
  Apparel:
    "Athletic layers with clean court styling for warmups, match play, travel, and recovery windows between sessions."
};

const publicSpecs = {
  Paddles: {
    Brand: "LEANGEL VONIX",
    Face: "Textured carbon-style surface",
    Core: "Polymer honeycomb profile",
    "Best for": "Fast hands, resets, and all-court rallies"
  },
  Balls: {
    Brand: "LEANGEL VONIX",
    Type: "Outdoor pickleball pack",
    "Best for": "Practice rotation and club sessions",
    Visibility: "High-contrast court color"
  },
  Bags: {
    Brand: "LEANGEL VONIX",
    Storage: "Paddles, balls, layers, and small essentials",
    "Best for": "League nights and travel days",
    Care: "Spot clean and air dry"
  },
  "Court Essentials": {
    Brand: "LEANGEL VONIX",
    Use: "Grip, protection, hydration, or sideline utility",
    "Best for": "Weekly maintenance and match-day readiness",
    Care: "Wipe clean after play"
  },
  "Training Kits": {
    Brand: "LEANGEL VONIX",
    Use: "Drills, warmups, court setup, and club sessions",
    "Best for": "Repeat reps and group practice",
    Setup: "Portable training format"
  },
  Apparel: {
    Brand: "LEANGEL VONIX",
    Fit: "Athletic, not compression",
    Use: "Court, travel, and recovery",
    Care: "Machine wash cold, hang dry"
  }
};

function stripHtml(value = "") {
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function money(value) {
  if (value == null) return 0;
  const number = typeof value === "number" ? value : Number(String(value).replace(/,/g, ""));
  return Number.isFinite(number) ? Number(number.toFixed(2)) : 0;
}

function titleCase(value) {
  return value.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function acceptedImage(image) {
  if (!image?.src) return false;
  const url = image.src.toLowerCase();
  if (!/\.(jpg|jpeg|png|webp)(\?|$)/.test(url)) return false;
  if (/size[-_ ]?chart|dimension|measurement|diagram|guide/.test(url)) return false;
  return (image.width ?? 0) >= 900 && (image.height ?? 0) >= 900;
}

function bestImage(product, variant) {
  const variantImage = variant?.featured_image;
  if (acceptedImage(variantImage)) return variantImage;
  return product.images?.find(acceptedImage);
}

function galleryImages(product, variant) {
  const chosen = [bestImage(product, variant), ...(product.images ?? []).filter(acceptedImage)];
  const seen = new Set();
  return chosen.filter((image) => {
    if (!image?.src || seen.has(image.src)) return false;
    seen.add(image.src);
    return true;
  }).slice(0, 1);
}

function normalizeOptionName(name, category) {
  const normalized = String(name ?? "").trim();
  if (!normalized || normalized === "Title") return "";
  if (/count|pack|size/i.test(normalized) && category === "Balls") return "Pack count";
  if (/size/i.test(normalized) && category === "Paddles") return "Thickness";
  if (/size/i.test(normalized) && category === "Apparel") return "Apparel size";
  if (/size/i.test(normalized) && category === "Bags") return "Bag size";
  if (/thickness/i.test(normalized)) return "Thickness";
  if (/grip/i.test(normalized)) return "Grip size";
  if (/weight/i.test(normalized)) return "Weight class";
  if (/color|colour/i.test(normalized)) return "Color";
  return normalized;
}

function normalizeOptionValue(name, value, category) {
  if (!value || value === "Default Title") return "";
  if (name === "Pack count" && category === "Balls" && /^\d+$/.test(String(value))) return `${value} pack`;
  return String(value).replace(/\//g, " / ");
}

function optionsFor(product, category, forcedVariant) {
  if (forcedVariant && category === "Balls") {
    const value = normalizeOptionValue("Pack count", forcedVariant.title, category);
    return value ? [{ name: "Pack count", values: [value] }] : [];
  }
  if (forcedVariant) return [];
  return (product.options ?? [])
    .map((option) => {
      const name = normalizeOptionName(option.name, category);
      const values = [...new Set((option.values ?? []).map((value) => normalizeOptionValue(name, value, category)).filter(Boolean))].slice(
        0,
        name === "Color" ? 4 : 6
      );
      return name && values.length ? { name, values } : null;
    })
    .filter(Boolean);
}

function variantMatchesOptions(product, category, variant, options) {
  return options.every((option, index) => {
    const value = normalizeOptionValue(option.name, variant?.[`option${index + 1}`], category);
    return !value || option.values.includes(value);
  });
}

function optionValuesFor(product, category, variant, options) {
  const values = {};
  options.forEach((option, index) => {
    const raw = variant?.[`option${index + 1}`];
    values[option.name] = normalizeOptionValue(option.name, raw, category) || option.values[0];
  });
  return values;
}

function availabilityFor(variant, index) {
  if (variant?.available === false) return "preorder";
  return index % 6 === 0 ? "low-stock" : "in-stock";
}

function specsFor({ brand, title, category, product, selectedVariant }) {
  const specs = {
    Brand: brand,
    "Source title": title,
    Category: category,
    "Preview boundary": "Real-product reference; live resale requires authorization"
  };
  const text = stripHtml(product.body_html ?? product.description ?? "");
  const thickness = title.match(/\b(12mm|14mm|16mm)\b/i)?.[1];
  if (thickness) specs.Thickness = thickness.toUpperCase();
  if (selectedVariant?.sku) specs.SKU = String(selectedVariant.sku);
  if (text) specs.Notes = text.slice(0, 150);
  return specs;
}

function taglineFor(category, brand) {
  const lines = {
    Paddles: `${brand} paddle option for players comparing touch, reach, and swing feel.`,
    Balls: `${brand} ball pack for practice rotations and open-play restocks.`,
    Bags: `${brand} carry piece for paddles, layers, and court-day organization.`,
    "Court Essentials": `${brand} court accessory for cleaner setup and repeat sessions.`,
    "Training Kits": `${brand} training gear for drills, nets, and club setup days.`,
    Apparel: `${brand} court-ready layer for warmups, match days, and travel.`
  };
  return lines[category];
}

function skillFor(category, index) {
  if (category === "Paddles") return index % 3 === 0 ? "Competitive" : index % 3 === 1 ? "Club regular" : "New player";
  if (category === "Training Kits") return index % 2 === 0 ? "Club regular" : "Competitive";
  return index % 4 === 0 ? "New player" : "Club regular";
}

function styleFor(category, title) {
  if (category === "Paddles") {
    if (/scorpeus|hyperion|pro v|pro iv/i.test(title)) return "Power";
    if (/agassi|perseus|control/i.test(title)) return "Control";
    return "All-court";
  }
  if (category === "Bags") return "Travel";
  if (category === "Apparel") return /jogger|hoodie|fleece|warm/i.test(title) ? "Recovery" : "Lifestyle";
  if (category === "Court Essentials") return /towel|wristband|water/i.test(title) ? "Recovery" : "Training";
  return "Training";
}

function colorFor(options, title) {
  const color = options.find((option) => option.name === "Color")?.values[0];
  if (color) return color;
  const match = title.match(/\b(black|white|green|yellow|blue|red|pink|orange|navy|gray|grey|lime)\b/i);
  return match ? titleCase(match[1].replace("grey", "gray")) : "Source shown";
}

function compareAtFor(variants) {
  const values = variants.map((variant) => money(variant.compare_at_price)).filter(Boolean);
  return values.length ? Math.max(...values) : undefined;
}

function sanitizeOptionValue(name, value, index = 0) {
  if (!value) return value;
  const colorValues = ["Court black", "Pickle lime", "Signal red", "Deep navy", "Chalk white", "Rally orange"];
  const modelValues = ["Control paddle", "Power paddle", "Hybrid paddle", "Team paddle"];
  if (name === "Color") return colorValues[index % colorValues.length];
  if (name === "Paddle Model") return modelValues[index % modelValues.length];
  return String(value)
    .replace(/JOOLA/gi, "LEANGEL VONIX")
    .replace(/Selkirk/gi, "LEANGEL VONIX")
    .replace(/Ben Johns|Collin Johns|Simone Jardim|Tyson McGuffin|Anna Bright|Federico Staksrud|Agassi|Graf/gi, "Team")
    .replace(/\s+/g, " ")
    .trim();
}

function sanitizeOptions(options) {
  return options.map((option) => ({
    ...option,
    values: [...new Set(option.values.map((value, index) => sanitizeOptionValue(option.name, value, index)))]
  }));
}

function publicPresentation(products) {
  const limits = {
    Paddles: 12,
    Balls: 8,
    Bags: 8,
    "Court Essentials": 12,
    "Training Kits": 8,
    Apparel: 12
  };
  const counts = {};

  return products
    .filter((product) => {
      const current = counts[product.category] ?? 0;
      if (current >= limits[product.category]) return false;
      counts[product.category] = current + 1;
      return true;
    })
    .map((product) => {
      const ordinal = counts[product.category + "-assigned"] = (counts[product.category + "-assigned"] ?? 0) + 1;
      const imageId = `${imagePrefixes[product.category]}-${String(ordinal).padStart(3, "0")}`;
      const sourceImagePath = join(root, "public", product.image.replace(/^\//, ""));
      const sourceExt = extname(sourceImagePath).toLowerCase() || ".jpg";
      const neutralImage = `/images/imported/dl-${imageId}${sourceExt}`;
      const neutralImagePath = join(root, "public", neutralImage.replace(/^\//, ""));
      if (existsSync(sourceImagePath)) copyFileSync(sourceImagePath, neutralImagePath);
      const publicName = publicNames[product.category][ordinal - 1];
      const publicId = `dl-${imageId}`;
      const options = sanitizeOptions(product.options);
      const optionByName = new Map(options.map((option) => [option.name, option.values]));
      const image = neutralImage;
      const variants = product.variants.map((variant, variantIndex) => {
        const optionValues = Object.fromEntries(
          Object.entries(variant.optionValues).map(([name, value]) => {
            const values = optionByName.get(name) ?? [];
            const sourceIndex = Math.max(0, product.options.find((option) => option.name === name)?.values.indexOf(value) ?? variantIndex);
            return [name, values[sourceIndex % Math.max(1, values.length)] ?? sanitizeOptionValue(name, value, sourceIndex)];
          })
        );
        const label = Object.values(optionValues).join(" / ") || "Standard";
        return {
          id: `${publicId}-${slugify(label)}`,
          label,
          optionValues,
          price: variant.price,
          inventoryStatus: variant.inventoryStatus,
          variantImage: image
        };
      });

      return {
        ...product,
        publicId,
        publicName,
        publicSlug: slugify(publicName),
        publicBrand: "LEANGEL VONIX",
        publicImage: image,
        publicGallery: [image],
        publicColor: options.find((option) => option.name === "Color")?.values[0] ?? "Pickle lime",
        publicOptions: options,
        publicVariants: variants,
        publicSpecs: publicSpecs[product.category],
        publicTagline: publicTaglines[product.category],
        publicDescription: publicDescriptions[product.category],
        publicUsapStatus: product.category === "Paddles" ? "See event rules" : "Training use"
      };
    });
}

function stageProduct({ sourceBrand, product, category, index, variant }) {
  const brand = sourceBrand === "Selkirk Sport" ? "Selkirk" : "JOOLA";
  const title = variant && variant.title !== "Default Title" ? `${product.title} - ${variant.title}` : product.title;
  const idPrefix = brand === "Selkirk" ? "selkirk" : "joola";
  const id = `${idPrefix}-${slugify(product.handle)}${variant ? `-${slugify(variant.title)}` : ""}`;
  const image = bestImage(product, variant);
  if (!image) return null;
  const gallery = galleryImages(product, variant);
  const options = optionsFor(product, category, variant);
  const selectedVariants = variant
    ? [variant]
    : (product.variants ?? []).filter((item) => variantMatchesOptions(product, category, item, options)).slice(0, 12);
  const publicVariants = selectedVariants.map((item, variantIndex) => {
    const label = item.title === "Default Title" ? "Standard" : item.title.replace(/\//g, " / ");
    const variantImage = bestImage(product, item) ?? image;
    return {
      id: `${id}-${slugify(label || "standard")}`,
      label,
      optionValues: optionValuesFor(product, category, item, options),
      price: money(item.price),
      inventoryStatus: availabilityFor(item, index + variantIndex),
      variantImageSourceUrl: variantImage.src
    };
  });

  const price = Math.min(...publicVariants.map((item) => item.price).filter(Boolean));

  return {
    id,
    sourceBrand: brand,
    sourceTitle: product.title,
    sourceVariantTitle: variant?.title,
    sourceUrl: brand === "Selkirk" ? `https://www.selkirk.com/products/${product.handle}` : `https://joola.com/products/${product.handle}`,
    sourceImageUrl: image.src,
    gallerySourceUrls: gallery.map((item) => item.src),
    category,
    imageQualityStatus: "accepted",
    permissionStatus: "public preview only",
    sourceCapturedAt: capturedAt,
    publicName: title,
    slug: slugify(title),
    brand,
    price,
    compareAt: compareAtFor(selectedVariants),
    tagline: taglineFor(category, brand),
    description: `Curated ${brand} product reference for the LEANGEL VONIX storefront preview. Use this static listing to evaluate the shopping flow; live sales require authorized product data, imagery, pricing, and fulfillment.`,
    color: colorFor(options, title),
    skillLevel: skillFor(category, index),
    playStyle: styleFor(category, title),
    options,
    variants: publicVariants,
    specs: specsFor({ brand, title, category, product, selectedVariant: variant }),
    usapStatus: category === "Apparel" || category === "Court Essentials" || category === "Training Kits" ? "Training use" : "See brand listing",
    featured: index % 11 === 0,
    bestSeller: index % 7 === 0,
    newArrival: index % 9 === 0,
    kit: category === "Training Kits"
  };
}

function uniqueProducts(products) {
  const seen = new Set();
  return products.filter((product) => {
    if (!product || seen.has(product.id)) return false;
    seen.add(product.id);
    return true;
  });
}

function pickJoolaProducts(file, category, count, predicate = () => true) {
  const data = readJson(file);
  return uniqueProducts(
    data.products
      .filter(predicate)
      .map((product, index) => stageProduct({ sourceBrand: product.vendor, product, category, index }))
  ).slice(0, count);
}

function pickBallVariants() {
  const data = readJson("joola-balls.json");
  const staged = [];
  for (const product of data.products.filter((item) => /ball/i.test(item.title) && !/caddy/i.test(item.title))) {
    for (const variant of product.variants ?? []) {
      const item = stageProduct({ sourceBrand: product.vendor, product, category: "Balls", index: staged.length, variant });
      if (item) staged.push(item);
    }
  }
  return staged;
}

async function buildStaging() {
  const selkirkBall = await readSelkirkBall();
  const balls = pickBallVariants();
  for (const variant of (selkirkBall.variants ?? []).slice(0, 2)) {
    const item = stageProduct({ sourceBrand: selkirkBall.vendor, product: selkirkBall, category: "Balls", index: balls.length, variant });
    if (item) balls.push(item);
  }

  const courtEssentialsHandles = new Set([
    "joola-pickleball-protective-edge-guard-tape",
    "joola-pro-v-pickleball-protective-edge-guard-tape",
    "joola-ss25-pickleball-edge-guard-tape",
    "joola-pickleball-clear-edge-guard-tape",
    "replacement-white-ridge-grip",
    "joola-replacement-feel-tec-pure-grip",
    "joola-premium-pickleball-paddle-overgrip-4-count",
    "neoprene-pickleball-paddle-covers",
    "joola-universal-neoprene-paddle-cover",
    "trinity-wristband",
    "joola-small-wordmark-towel",
    "joola-large-wordmark-towel",
    "joola-water-bottle",
    "rjx-boost-eyewear",
    "rjx-enhance-eyewear"
  ]);

  const trainingHandles = new Set([
    "pro-dink-net",
    "symmetry-pickleball-net",
    "elemental-pickleball-net",
    "pro-pickleball-net-c",
    "pro-pickleball-net-s",
    "pickleball-ball-caddy",
    "pro-barrier-flex-short"
  ]);

  const staging = [
    ...pickJoolaProducts("joola-paddles.json", "Paddles", 12, (product) => /pickleball paddle/i.test(product.title)),
    ...balls.slice(0, 8),
    ...pickJoolaProducts("joola-bags.json", "Bags", 8, (product) => /bag|backpack|duffle|tote/i.test(product.title) && !/cover/i.test(product.title)),
    ...pickJoolaProducts("joola-accessories.json", "Court Essentials", 12, (product) => courtEssentialsHandles.has(product.handle)),
    ...pickJoolaProducts("joola-accessories.json", "Training Kits", 6, (product) => trainingHandles.has(product.handle)),
    ...pickJoolaProducts("joola-paddles.json", "Training Kits", 2, (product) => /pack|set/i.test(product.title)),
    ...pickJoolaProducts("joola-mens.json", "Apparel", 4),
    ...pickJoolaProducts("joola-womens.json", "Apparel", 4),
    ...pickJoolaProducts("joola-unisex.json", "Apparel", 4)
  ];

  return uniqueProducts(staging);
}

function extensionFor(url, contentType) {
  const pathExt = extname(new URL(url).pathname).toLowerCase();
  if ([".jpg", ".jpeg", ".png", ".webp"].includes(pathExt)) return pathExt === ".jpeg" ? ".jpg" : pathExt;
  if (contentType?.includes("png")) return ".png";
  if (contentType?.includes("webp")) return ".webp";
  return ".jpg";
}

async function downloadImage(url, fileBase) {
  const existing = readdirSync(imageDir).find((file) => file.startsWith(`${fileBase}.`));
  if (existing) return `/images/imported/${existing}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);
  const response = await fetch(url, { signal: controller.signal });
  clearTimeout(timeout);
  if (!response.ok) throw new Error(`Failed image ${url}: ${response.status}`);
  const type = response.headers.get("content-type") ?? "";
  if (!type.startsWith("image/")) throw new Error(`Non-image response for ${url}`);
  const ext = extensionFor(url, type);
  const file = join(imageDir, `${fileBase}${ext}`);
  if (!existsSync(file)) {
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length < 10_000) throw new Error(`Rejected tiny image ${url}`);
    writeFileSync(file, bytes);
  }
  return `/images/imported/${basename(file)}`;
}

async function hydrateLocalImages(staged) {
  for (const product of staged) {
    const sourceToLocal = new Map();
    const urls = [...product.gallerySourceUrls, ...product.variants.map((variant) => variant.variantImageSourceUrl)];
    let imageIndex = 0;
    for (const url of [...new Set(urls)]) {
      sourceToLocal.set(url, await downloadImage(url, `${product.id}-${imageIndex++}`));
    }
    product.image = sourceToLocal.get(product.sourceImageUrl) ?? sourceToLocal.values().next().value;
    product.gallery = product.gallerySourceUrls.map((url) => sourceToLocal.get(url)).filter(Boolean);
    if (!product.gallery.includes(product.image)) product.gallery.unshift(product.image);
    product.variants = product.variants.map((variant) => ({
      id: variant.id,
      label: variant.label,
      optionValues: variant.optionValues,
      price: variant.price,
      inventoryStatus: variant.inventoryStatus,
      variantImage: sourceToLocal.get(variant.variantImageSourceUrl) ?? product.image
    }));
  }
  return staged;
}

function publicProduct(product) {
  return {
    id: product.publicId,
    slug: product.publicSlug,
    brand: product.publicBrand,
    name: product.publicName,
    category: product.category,
    tagline: product.publicTagline,
    description: product.publicDescription,
    price: product.price,
    ...(product.compareAt && product.compareAt > product.price ? { compareAt: product.compareAt } : {}),
    image: product.publicImage,
    gallery: product.publicGallery,
    color: product.publicColor,
    skillLevel: product.skillLevel,
    playStyle: product.playStyle,
    options: product.publicOptions,
    variants: product.publicVariants,
    specs: product.publicSpecs,
    usapStatus: product.publicUsapStatus,
    ...(product.featured ? { featured: true } : {}),
    ...(product.bestSeller ? { bestSeller: true } : {}),
    ...(product.newArrival ? { newArrival: true } : {}),
    ...(product.kit ? { kit: true } : {})
  };
}

function catalogSource(products) {
  return `import type { PlayStyle, Product, ProductCategory, SkillLevel } from "./types";

export const categories: ProductCategory[] = [
  "Paddles",
  "Balls",
  "Bags",
  "Court Essentials",
  "Training Kits",
  "Apparel"
];

export function categoryToSlug(category: ProductCategory) {
  return category.toLowerCase().replace(/\\s+/g, "-");
}

export function categoryFromSlug(slug: string): ProductCategory | undefined {
  return categories.find((category) => categoryToSlug(category) === slug);
}

export const products: Product[] = ${JSON.stringify(products.map(publicProduct), null, 2)};

export const skillLevels: SkillLevel[] = ["New player", "Club regular", "Competitive"];

export const playStyles: PlayStyle[] = ["Control", "Power", "All-court", "Training", "Travel", "Recovery", "Lifestyle"];

export function getProducts() {
  return products;
}

export function getFeaturedProducts() {
  return products.filter((product) => product.featured);
}

export function getBestSellers() {
  return products.filter((product) => product.bestSeller).slice(0, 6);
}

export function getNewArrivals() {
  return products.filter((product) => product.newArrival).slice(0, 6);
}

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getProductsByCategory(category: ProductCategory) {
  return products.filter((product) => product.category === category);
}

export function getRelatedProducts(product: Product) {
  return products
    .filter((candidate) => candidate.id !== product.id)
    .filter(
      (candidate) =>
        candidate.category === product.category ||
        candidate.playStyle === product.playStyle ||
        candidate.skillLevel === product.skillLevel ||
        candidate.kit
    )
    .slice(0, 4);
}

export function formatPrice(value: number) {
  const hasCents = Math.round(value * 100) % 100 !== 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0
  }).format(value);
}
`;
}

const staged = publicPresentation(await hydrateLocalImages(await buildStaging()));
writeFileSync(stagingPath, `${JSON.stringify(staged.map(({ image, gallery, variants, ...product }) => product), null, 2)}\n`);
writeFileSync(catalogPath, catalogSource(staged));
console.log(`Imported ${staged.length} real products.`);
