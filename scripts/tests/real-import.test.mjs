import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";

const root = process.cwd();
const read = (file) => readFileSync(join(root, file), "utf8");
const require = createRequire(import.meta.url);

function loadTsModule(file) {
  const filename = join(root, file);
  const output = ts.transpileModule(read(file), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022
    }
  }).outputText;
  const module = { exports: {} };
  const wrapped = new Function("exports", "require", "module", "__filename", "__dirname", output);
  wrapped(module.exports, require, module, filename, root);
  return module.exports;
}

const requiredCategoryCounts = {
  Paddles: 12,
  Balls: 8,
  Bags: 8,
  "Court Essentials": 12,
  "Training Kits": 8,
  Apparel: 12
};

const allowedSources = [
  { brand: "JOOLA", sourceUrl: /^https:\/\/joola\.com\/products\//, imageUrl: /^https:\/\/cdn\.shopify\.com\// },
  { brand: "Selkirk", sourceUrl: /^https:\/\/www\.selkirk\.com\/products\//, imageUrl: /^https:\/\/cdn\.shopify\.com\// }
];

test("real import staging keeps source metadata outside the public catalog", () => {
  const stagingPath = "scripts/data/real-products-staging.json";
  assert.ok(existsSync(join(root, stagingPath)), "expected real import staging data");

  const staged = JSON.parse(read(stagingPath));
  assert.ok(staged.length >= 60, `expected at least 60 staged real products, found ${staged.length}`);

  for (const [category, minimum] of Object.entries(requiredCategoryCounts)) {
    const count = staged.filter((product) => product.category === category).length;
    assert.ok(count >= minimum, `expected ${minimum} staged ${category} products, found ${count}`);
  }

  for (const product of staged) {
    const allowed = allowedSources.find((source) => source.brand === product.sourceBrand);
    assert.ok(allowed, `${product.id} needs an approved source brand`);
    assert.match(product.sourceUrl, allowed.sourceUrl, `${product.id} needs a source product URL`);
    assert.match(product.sourceImageUrl, allowed.imageUrl, `${product.id} needs the raw image URL`);
    assert.equal(product.permissionStatus, "public preview only", `${product.id} needs a permission boundary`);
    assert.equal(product.imageQualityStatus, "accepted", `${product.id} needs an accepted image-quality status`);
  }
});

test("public catalog is generated from real products without leaking internal fields", () => {
  const catalog = loadTsModule("src/lib/catalog.ts");
  const products = catalog.products;

  assert.ok(products.length >= 60, `expected at least 60 public products, found ${products.length}`);
  assert.ok(products.every((product) => product.brand === "LEANGEL VONIX"), "public products should present the store brand only");
  assert.ok(!products.some((product) => product.description.includes("LEANGEL VONIX static preview")), "mock catalog copy should be removed");

  const publicJson = JSON.stringify(products);
  for (const blocked of [
    "sourceUrl",
    "sourceImageUrl",
    "sourceBrand",
    "supplier",
    "licenseStatus",
    "permissionStatus",
    "internalNotes",
    "JOOLA",
    "Selkirk",
    "joola",
    "selkirk",
    "Ben Johns",
    "Agassi",
    "Graf"
  ]) {
    assert.doesNotMatch(publicJson, new RegExp(blocked, "i"), `${blocked} leaked into public catalog`);
  }

  for (const product of products) {
    assert.match(product.image, /^\/images\/imported\/dl-[a-z]+-\d{3}\.(jpg|png|webp)$/, `${product.slug} should use a neutral imported image path`);
    assert.ok(existsSync(join(root, "public", product.image)), `${product.slug} imported image file is missing`);
  }
});
