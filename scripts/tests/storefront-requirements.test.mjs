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

const catalogSource = read("src/lib/catalog.ts");
const catalog = loadTsModule("src/lib/catalog.ts");
const layoutSource = read("src/app/layout.tsx");
const homeSource = read("src/components/StorefrontClient.tsx");
const categorySource = read("src/components/CategoryClient.tsx");
const pdpSource = read("src/components/ProductDetailClient.tsx");
const productCardSource = read("src/components/ProductCard.tsx");
const checkoutSource = read("src/components/CheckoutClient.tsx");
const providerSource = read("src/components/StorefrontProvider.tsx");
const accountSource = read("src/components/AccountClient.tsx");
const policiesSource = read("src/lib/policies.ts");
const policyPageSource = read("src/app/policies/[slug]/page.tsx");
const globalsSource = read("src/app/globals.css");
const headerSource = read("src/components/SiteHeader.tsx");
const aboutSource = read("src/app/about/page.tsx");
const contactSource = read("src/app/contact/page.tsx");
const policiesModule = loadTsModule("src/lib/policies.ts");

const requiredLaunchRoutes = [
  ["account", "src/app/account/page.tsx"],
  ["account orders", "src/app/account/orders/page.tsx"],
  ["account addresses", "src/app/account/addresses/page.tsx"],
  ["account warranty", "src/app/account/warranty/page.tsx"],
  ["account password", "src/app/account/password/page.tsx"],
  ["order status", "src/app/order-status/page.tsx"],
  ["wishlist", "src/app/wishlist/page.tsx"],
  ["about", "src/app/about/page.tsx"],
  ["faq", "src/app/faq/page.tsx"],
  ["size guide", "src/app/size-guide/page.tsx"],
  ["contact", "src/app/contact/page.tsx"]
];

const requiredPolicySlugs = [
  "shipping",
  "returns-refunds",
  "warranty",
  "privacy",
  "terms",
  "accessibility",
  "do-not-sell-share",
  "cookie-preferences"
];

const requiredCategoryCounts = {
  Paddles: 12,
  Balls: 8,
  Bags: 8,
  "Court Essentials": 12,
  "Training Kits": 8,
  Apparel: 12
};

test("catalog reaches required storefront scale by category", () => {
  const productCount = catalog.products.length;
  assert.ok(productCount >= 60, `expected at least 60 products, found ${productCount}`);

  for (const [category, minimum] of Object.entries(requiredCategoryCounts)) {
    const count = catalog.products.filter((product) => product.category === category).length;
    assert.ok(count >= minimum, `expected ${minimum} ${category} products, found ${count}`);
  }
});

test("public catalog exposes shopper-facing merchandising fields only", () => {
  assert.doesNotMatch(catalogSource, /sourceUrl|sourceDomain|supplier|licenseStatus|permissionStatus|internalNotes/i);
  assert.doesNotMatch(catalogSource, /injury-proof|guaranteed win|official partner|officially certified/i);
  assert.doesNotMatch(catalogSource, /usapStatus:\s*"Approved"/);
  for (const product of catalog.products) {
    assert.ok(product.skillLevel, `${product.slug} is missing skillLevel`);
    assert.ok(product.playStyle, `${product.slug} is missing playStyle`);
    assert.ok(product.variants.every((variant) => variant.variantImage), `${product.slug} has a variant without variantImage`);
  }
});

test("public brand and merchant identity are consistent across review surfaces", () => {
  assert.ok(catalog.products.every((product) => product.brand === "LEANGEL VONIX"));
  assert.equal(policiesModule.merchantInfo.publicName, "LEANGEL VONIX");
  assert.equal(policiesModule.merchantInfo.legalName, "LEANGEL VONIX INC");
  assert.equal(policiesModule.merchantInfo.entityId, "2607071085598B");
  assert.equal(policiesModule.merchantInfo.jurisdiction, "CO");
  assert.equal(policiesModule.merchantInfo.legalAddressSameAsDba, true);
  assert.equal(policiesModule.merchantInfo.legalPhone, "654-654-9889");
  assert.equal(
    policiesModule.merchantInfo.legalAddress,
    "909 Nocturne Dr, Salt Lake City, UT 84116"
  );

  const publicBrandSurfaces = [layoutSource, headerSource, homeSource, aboutSource, contactSource, policiesSource].join("\n");
  assert.doesNotMatch(publicBrandSurfaces, /DINK LABS/i);
  assert.match(publicBrandSurfaces, /LEANGEL VONIX INC/);
  assert.match(publicBrandSurfaces, /909 Nocturne Dr, Salt Lake City, UT 84116/);
  assert.match(publicBrandSurfaces, /654-654-9889/);
  assert.match(publicBrandSurfaces, /2607071085598B/);
  assert.match(contactSource, /Colorado entity ID/);
  assert.match(contactSource, /same as DBA/i);
  assert.match(policiesSource, /Colorado entity ID: 2607071085598B/);
  assert.match(policiesSource, /Legal business address \(same as DBA\): 909 Nocturne Dr/);
  assert.match(homeSource, /hero-paddle-court-leangel-vonix\.png/);
  assert.match(homeSource, /starter-kit-leangel-vonix\.png/);
  assert.match(homeSource, /paddle-tech-leangel-vonix\.png/);
});

test("product primary images are unique local preview assets", () => {
  const images = catalog.products.map((product) => product.image);
  assert.equal(new Set(images).size, catalog.products.length, "each product needs a unique primary image");

  for (const product of catalog.products) {
    assert.match(product.image, /^\/images\/(products|imported)\/.+\.(png|jpg|webp)$/, `${product.slug} should use a local product preview image`);
    assert.ok(existsSync(join(root, "public", product.image)), `${product.slug} image file is missing`);
  }
});

test("public image manifest is local, complete, and launch-safe named", () => {
  const unsafePathPattern = /joola|selkirk|ben-johns|agassi|graf|source|supplier|license|permission/i;

  for (const product of catalog.products) {
    assert.ok(product.gallery.length > 0, `${product.slug} needs a product gallery`);
    for (const image of [product.image, ...product.gallery]) {
      assert.match(image, /^\/images\/(products|imported|generated)\/.+\.(png|jpg|webp)$/, `${product.slug} image path must be local: ${image}`);
      assert.ok(existsSync(join(root, "public", image)), `${product.slug} gallery image is missing: ${image}`);
      assert.doesNotMatch(image, unsafePathPattern, `${product.slug} image path exposes source or supplier naming: ${image}`);
    }
  }
});

test("home page contains complete shopping and guidance modules", () => {
  for (const phrase of [
    "Best sellers",
    "New arrivals",
    "Build your kit",
    "Paddle finder",
    "Bundle discount preview",
    "Featured collections",
    "Editorial court guide"
  ]) {
    assert.match(homeSource, new RegExp(phrase));
  }
});

test("launch-critical independent store routes exist", () => {
  for (const [label, routeFile] of requiredLaunchRoutes) {
    assert.ok(existsSync(join(root, routeFile)), `missing launch route for ${label}: ${routeFile}`);
  }

  for (const slug of requiredPolicySlugs) {
    assert.match(policiesSource, new RegExp(`slug:\\s*"${slug}"`), `missing policy slug ${slug}`);
  }
});

test("policies expose review-ready metadata and sections", () => {
  for (const policy of policiesModule.policies) {
    assert.ok(policy.effectiveDate, `${policy.slug} is missing effectiveDate`);
    assert.ok(policy.lastUpdated, `${policy.slug} is missing lastUpdated`);
    assert.ok(policy.summary, `${policy.slug} is missing summary`);
    assert.ok(Array.isArray(policy.sections) && policy.sections.length > 0, `${policy.slug} needs sections`);
    for (const section of policy.sections) {
      assert.ok(section.heading, `${policy.slug} has a section without a heading`);
      assert.ok(Array.isArray(section.body) && section.body.length > 0, `${policy.slug} has an empty section body`);
    }
  }

  assert.doesNotMatch(
    policiesSource,
    /static preview|placeholder|before launch|before live commerce|Merchant\/legal review required/i,
    "payment-review policies should not expose development or legal-placeholder language"
  );
  for (const phrase of ["Order cancellation", "Return shipping", "Payment", "Global Privacy Control", "Cookie categories"]) {
    assert.match(policiesSource, new RegExp(phrase), `missing payment-review policy topic: ${phrase}`);
  }
});

test("storefront removes reveal animation primitives while preserving useful feedback", () => {
  const source = [homeSource, pdpSource, productCardSource, globalsSource].join("\n");

  assert.doesNotMatch(source, /MotionReveal|motion-reveal|data-motion|reveal--|@keyframes revealUp/);
  assert.doesNotMatch(homeSource, /className="[^"]*\breveal\b/);
  assert.match(source, /prefers-reduced-motion/);
  assert.match(source, /cart-add-feedback/);
  assert.doesNotMatch(source, /HeroCourtMotion|motionPaused|Pause motion/);
});

test("policy titles and the mobile purchase bar use deliberate responsive states", () => {
  assert.match(policyPageSource, /policy-title--long/);
  assert.match(globalsSource, /\.policy-title--long/);
  assert.match(pdpSource, /primaryActionsRef/);
  assert.match(pdpSource, /boundingClientRect\.bottom\s*<\s*0/);
  assert.match(globalsSource, /\.mobile-sticky-cta\.is-visible/);
});

test("footer payment methods use a compact closing bar with uniform logo slots", () => {
  assert.match(globalsSource, /\.site-footer__bottom\s*{[^}]*grid-template-columns:\s*1fr/s);
  assert.match(globalsSource, /\.footer-payment-pill\s*{[^}]*width:\s*52px/s);
  assert.match(globalsSource, /\.footer-payment-logo\s*{[^}]*max-width:\s*48px/s);
});

test("merchant detail cards collapse to one column on mobile", () => {
  assert.match(
    globalsSource,
    /@media \(max-width: 720px\)[\s\S]*?\.content-grid,[\s\S]*?\.content-grid--wide[\s\S]*?grid-template-columns: 1fr;/
  );
});

test("cart drawer stays above the cookie banner so guests can checkout", () => {
  const cookieBannerZ = Number(globalsSource.match(/\.cookie-banner\s*{[\s\S]*?z-index:\s*(\d+);/)?.[1]);
  const cartDrawerZ = Number(globalsSource.match(/\.cart-drawer\s*{[\s\S]*?z-index:\s*(\d+);/)?.[1]);
  const cartScrimZ = Number(globalsSource.match(/\.cart-scrim\s*{[\s\S]*?z-index:\s*(\d+);/)?.[1]);

  assert.ok(cartDrawerZ > cookieBannerZ, `cart drawer z-index ${cartDrawerZ} must exceed cookie banner ${cookieBannerZ}`);
  assert.ok(cartScrimZ > cookieBannerZ, `cart scrim z-index ${cartScrimZ} must exceed cookie banner ${cookieBannerZ}`);
});

test("checkout routes close the cart drawer after soft navigation", () => {
  assert.match(providerSource, /usePathname/);
  assert.match(providerSource, /pathname === ["']\/checkout["']/);
  assert.match(providerSource, /setCartOpen\(false\)/);
});

test("category and search experiences include required filters and empty states", () => {
  for (const phrase of ["Price range", "Skill level", "Play style", "Recommended reset"]) {
    assert.match(categorySource, new RegExp(phrase));
  }

  assert.ok(existsSync(join(root, "src/app/search/page.tsx")), "expected a dedicated search route");
  assert.ok(existsSync(join(root, "src/components/SearchClient.tsx")), "expected a dedicated search client");
  const searchSource = read("src/components/SearchClient.tsx");
  for (const phrase of ["Popular searches", "Category", "Price range", "No products match"]) {
    assert.match(searchSource, new RegExp(phrase));
  }
});

test("PDP supports variant images, inventory status, fit guidance, comparison, and recommendations", () => {
  for (const phrase of [
    "variantImage",
    "inventoryStatus",
    "Fit / grip guide",
    "Paddle comparison",
    "Which paddle is right for you"
  ]) {
    assert.match(pdpSource, new RegExp(phrase));
  }
});

test("checkout uses Stripe embedded checkout and keeps an empty cart state", () => {
  for (const phrase of [
    "Secure checkout",
    "EmbeddedCheckoutProvider",
    "EmbeddedCheckout",
    "Your cart is empty",
    "Calculated by Stripe",
    "United States only"
  ]) {
    assert.match(checkoutSource, new RegExp(phrase));
  }
});

test("checkout handles non-JSON API failures without a client parse error", () => {
  assert.match(checkoutSource, /await response\.text\(\)/);
  assert.match(checkoutSource, /JSON\.parse/);
  assert.match(checkoutSource, /Checkout is temporarily unavailable/);
});

test("account preview includes login and registration flows without real authentication", () => {
  for (const phrase of [
    "Sign in",
    "Create account",
    "No real account is created",
    "No password is stored",
    "Preview mode",
    "Orders",
    "Addresses"
  ]) {
    assert.match(accountSource, new RegExp(phrase));
  }
});

test("all policy pages are reachable from the footer", () => {
  const slugs = [...policiesSource.matchAll(/slug:\s*"([^"]+)"/g)].map((match) => match[1]);
  assert.ok(slugs.length >= 9, "expected full policy set");
  assert.doesNotMatch(layoutSource, /policies\.slice/);
  for (const slug of slugs) {
    assert.match(layoutSource, new RegExp(`/policies/\\$\\{policy.slug\\}`));
    assert.match(policiesSource, new RegExp(`slug:\\s*"${slug}"`));
  }
});
