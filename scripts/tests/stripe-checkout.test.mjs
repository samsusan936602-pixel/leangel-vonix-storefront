import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";

const root = process.cwd();
const nodeRequire = createRequire(import.meta.url);
const moduleCache = new Map();

function read(file) {
  return readFileSync(join(root, file), "utf8");
}

function loadTsModule(file) {
  if (moduleCache.has(file)) return moduleCache.get(file);
  const filename = join(root, file);
  const output = ts.transpileModule(read(file), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022
    }
  }).outputText;
  const module = { exports: {} };
  moduleCache.set(file, module.exports);
  const localRequire = (specifier) => {
    if (specifier === "./catalog" || specifier === "@/lib/catalog") return loadTsModule("src/lib/catalog.ts");
    if (specifier === "./commerce-contracts" || specifier === "@/lib/commerce-contracts") return loadTsModule("src/lib/commerce-contracts.ts");
    if (specifier === "./types" || specifier === "@/lib/types") return {};
    return nodeRequire(specifier);
  };
  const wrapped = new Function("exports", "require", "module", "__filename", "__dirname", output);
  wrapped(module.exports, localRequire, module, filename, join(root, file, ".."));
  return module.exports;
}

test("Stripe checkout contract module exists", () => {
  assert.ok(existsSync(join(root, "src/lib/stripe-checkout.ts")), "missing Stripe checkout contract module");
});

test("Stripe checkout session params enforce USD, embedded checkout, automatic tax, and US-only shipping", () => {
  const { buildCheckoutSessionParams } = loadTsModule("src/lib/stripe-checkout.ts");
  const params = buildCheckoutSessionParams({
    origin: "https://langorace.com",
    lines: [{ productId: "dl-pdl-001", variantId: "dl-pdl-001-16mm-court-black", quantity: 1 }]
  });

  assert.equal(params.mode, "payment");
  assert.equal(params.ui_mode, "embedded_page");
  assert.equal(params.currency, "usd");
  assert.equal(params.locale, "en");
  assert.deepEqual(params.automatic_tax, { enabled: true });
  assert.deepEqual(params.shipping_address_collection, { allowed_countries: ["US"] });
  assert.equal(params.billing_address_collection, "auto");
  assert.equal(params.customer_creation, "always");
  assert.equal(params.return_url, "https://langorace.com/checkout/complete?session_id={CHECKOUT_SESSION_ID}");
  assert.equal(params.line_items[0].price_data.currency, "usd");
  assert.equal(params.line_items[0].quantity, 1);
});

test("Stripe checkout session params use catalog prices and existing shipping rules", () => {
  const { buildCheckoutSessionParams } = loadTsModule("src/lib/stripe-checkout.ts");
  const paidShipping = buildCheckoutSessionParams({
    origin: "https://langorace.com",
    lines: [{ productId: "dl-ball-001", variantId: "dl-ball-001-3-pack", quantity: 1 }]
  });
  const freeShipping = buildCheckoutSessionParams({
    origin: "https://langorace.com",
    lines: [{ productId: "dl-pdl-001", variantId: "dl-pdl-001-16mm-court-black", quantity: 1 }]
  });

  assert.equal(paidShipping.line_items[0].price_data.unit_amount, 995);
  assert.deepEqual(
    paidShipping.shipping_options.map((option) => option.shipping_rate_data.fixed_amount.amount),
    [900, 1900]
  );
  assert.deepEqual(
    freeShipping.shipping_options.map((option) => option.shipping_rate_data.fixed_amount.amount),
    [0, 1900]
  );
});

test("Stripe checkout rejects empty carts, unknown variants, and invalid quantities", () => {
  const { parseCheckoutLines } = loadTsModule("src/lib/stripe-checkout.ts");

  assert.throws(() => parseCheckoutLines([]), /cart is empty/i);
  assert.throws(
    () => parseCheckoutLines([{ productId: "dl-pdl-001", variantId: "missing", quantity: 1 }]),
    /unavailable item/i
  );
  assert.throws(
    () => parseCheckoutLines([{ productId: "dl-pdl-001", variantId: "dl-pdl-001-16mm-court-black", quantity: 13 }]),
    /quantity/i
  );
});

test("checkout page embeds Stripe while keeping an explicit empty cart state", () => {
  const checkoutSource = read("src/components/CheckoutClient.tsx");
  const apiSource = read("src/app/api/stripe/checkout/route.ts");

  assert.match(checkoutSource, /EmbeddedCheckoutProvider/);
  assert.match(checkoutSource, /EmbeddedCheckout/);
  assert.match(checkoutSource, /Your cart is empty/);
  assert.match(apiSource, /buildCheckoutSessionParams/);
});
