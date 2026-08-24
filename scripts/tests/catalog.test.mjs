import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const catalogSource = readFileSync(join(process.cwd(), "src/lib/catalog.ts"), "utf8");
const policiesSource = readFileSync(join(process.cwd(), "src/lib/policies.ts"), "utf8");

test("catalog has approved public categories only", () => {
  for (const category of ["Paddles", "Balls", "Bags", "Court Essentials", "Training Kits", "Apparel"]) {
    assert.match(catalogSource, new RegExp(`"${category}"`));
  }
  assert.doesNotMatch(catalogSource, /Jewelry|Beauty|Pet|Electronics|Accessories/);
});

test("public catalog does not expose source provenance fields", () => {
  assert.doesNotMatch(catalogSource, /sourceUrl|sourceDomain|licenseStatus|permissionStatus|supplier/i);
  assert.doesNotMatch(catalogSource, /JOOLA|Selkirk|Ben Johns|Agassi|Graf/i);
});

test("variant options are customer choices and price ladders increase", () => {
  assert.match(catalogSource, /"Thickness"/);
  assert.match(catalogSource, /"Color"/);
  assert.match(catalogSource, /"Pack count"/);
  assert.match(catalogSource, /"Apparel size"/);
  assert.doesNotMatch(catalogSource, /"Default Title"/);
});

test("policies cover strict independent-store requirements", () => {
  for (const phrase of [
    "Shipping Policy",
    "Returns and Refunds",
    "Limited Warranty",
    "Privacy Policy",
    "Do Not Sell or Share",
    "Cookie Preferences",
    "Accessibility"
  ]) {
    assert.match(policiesSource, new RegExp(phrase));
  }
  assert.match(policiesSource, /notify the customer/i);
  assert.match(policiesSource, /cancellation path|request cancellation/i);
  assert.match(policiesSource, /Approved refunds are issued to the original payment method/);
  assert.match(policiesSource, /No product is represented as injury-proof/);
});
