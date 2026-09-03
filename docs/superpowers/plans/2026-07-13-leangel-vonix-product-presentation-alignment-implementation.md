# LEANGEL VONIX Product Presentation Alignment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Align collection cards and product-detail content while presenting canonical zero prices as `Free`, separating verified price from availability, and preserving exact canonical variant and SKU behavior.

**Architecture:** Add one presentation-only price formatter beside the existing catalog validity helpers, then make ProductCard and ProductDetail consume the same canonical variant semantics. CSS changes stay scoped to product presentation, while component and production Playwright tests prove price, availability, alignment, accessibility, responsive behavior, and the unchanged cart/checkout boundary.

**Tech Stack:** Next.js 15 App Router static export, React 19, strict TypeScript, Zustand 5, Vitest 3, Testing Library, existing Playwright production QA, and existing global CSS.

---

## Authorization and Safety Boundary

- Do not edit `src/data/real-catalog.json`, `data/scraped/`, `config/catalog-sources.json`, product images, source URLs, sourcing evidence, or audit fields.
- Do not invent or replace prices, SKUs, variants, option names, selected-option values, availability, materials, claims, or images.
- Do not alter merchant facts, the four footer groups, policies, service area, return window, checkout regions, or browser-local commerce behavior.
- Preserve `.playwright-cli/`, `test-results/`, `.superpowers/brainstorm/`, and all unrelated user files.
- Do not stage or commit. The user approved the design, not Git history mutation.
- Do not merge, reset, clean, push, open a pull request, deploy, or connect an external service.
- Keep 126 static pages and keep every new visitor string English.

## File Map

- Modify `src/lib/catalog-public.ts`: shared `formatVariantPrice` presentation helper; no catalog mutation.
- Modify `src/lib/catalog-public.test.ts`: positive, zero, invalid, and unavailable price-label unit tests.
- Modify `src/components/product-card.tsx`: aligned semantic card structure, independent price and availability text, canonical Quick add eligibility.
- Modify `src/components/product-detail.tsx`: canonical display-variant fallback, Product reference, aligned purchase state, non-button unavailable state.
- Modify `src/components/product-presentation.test.tsx`: card/detail RED-GREEN coverage, including free and unavailable variants.
- Modify `src/app/globals.css`: Editorial Grid card rows, price/status hierarchy, detail spacing, responsive rules, focus, and reduced motion.
- Modify `qa/production-storefront.spec.js`: canonical free/unavailable assertions and measured desktop/mobile card alignment.
- Modify `design-qa.md`: dated visual evidence and compliance record.
- Refresh the existing Shop desktop/mobile and Product Detail production screenshots, and add an unavailable Product Detail screenshot.

## Task 1: Shared Canonical Price Presentation

**Files:**
- Modify: `src/lib/catalog-public.test.ts`
- Modify: `src/lib/catalog-public.ts`

**Interface:**

```ts
export function formatVariantPrice(variant: ProductVariant | undefined): string | null
```

The helper is display-only. Catalog validity, purchasability, cart validation, and checkout reconciliation remain authoritative.

- [ ] **Step 1: Write the failing formatter tests**

Add `formatVariantPrice` to the import list in `src/lib/catalog-public.test.ts`, then add:

```ts
it("formats canonical positive and zero amounts without inventing a price", () => {
  const product = toPublicProduct(catalogDataForTesting[0]);
  const base = product.variants[0];

  expect(formatVariantPrice({ ...base, price: { amount: 21.99, currencyCode: "USD" } })).toBe("$21.99");
  expect(formatVariantPrice({ ...base, price: { amount: 0, currencyCode: "USD" } })).toBe("Free");
  expect(formatVariantPrice({
    ...base,
    availableForSale: false,
    price: { amount: 48, currencyCode: "USD" },
  })).toBe("$48.00");
});

it("omits malformed price data", () => {
  const product = toPublicProduct(catalogDataForTesting[0]);
  const base = product.variants[0];

  expect(formatVariantPrice(undefined)).toBeNull();
  expect(formatVariantPrice({ ...base, price: { amount: Number.NaN, currencyCode: "USD" } })).toBeNull();
  expect(formatVariantPrice({ ...base, price: { amount: -1, currencyCode: "USD" } })).toBeNull();
  expect(formatVariantPrice({ ...base, price: { amount: 10, currencyCode: "INVALID" } })).toBeNull();
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run `npm test -- src/lib/catalog-public.test.ts`.

Expected: FAIL because `formatVariantPrice` is not exported.

- [ ] **Step 3: Implement the minimal formatter**

Add after `isPurchasableVariant` in `src/lib/catalog-public.ts`:

```ts
export function formatVariantPrice(variant: ProductVariant | undefined): string | null {
  if (!isStructurallyValidVariant(variant)) return null;
  if (variant.price.amount === 0) return "Free";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: variant.price.currencyCode,
  }).format(variant.price.amount);
}
```

Availability is deliberately not a formatting condition. A verified source price may display for an unavailable variant while remaining non-purchasable.

- [ ] **Step 4: Verify GREEN and inspect the diff**

Run:

```powershell
npm test -- src/lib/catalog-public.test.ts
git diff --check -- src/lib/catalog-public.ts src/lib/catalog-public.test.ts
```

Expected: tests pass and only the helper/tests changed. Do not stage or commit.

## Task 2: Editorial Grid Product Cards

**Files:**
- Modify: `src/components/product-presentation.test.tsx`
- Modify: `src/components/product-card.tsx`

**Contract:** The exact resolved canonical variant remains the only price and Quick add source. Product-level availability and variant validity both gate purchase. Price and availability use separate visible elements. Collection cards never display SKU.

- [ ] **Step 1: Write failing card tests**

Update existing card expectations from `Unavailable` to `Currently unavailable`. Replace the old unavailable-card test with:

```tsx
it("card shows a canonical unavailable price without exposing Quick add", () => {
  const unavailable = {
    ...catalog[0].variants[0],
    availableForSale: false,
    price: { amount: 42, currencyCode: "USD" },
  };
  render(<ProductCard
    product={{ ...catalog[0], availability: "unavailable", variants: [unavailable] }}
    variant={unavailable}
  />);

  expect(screen.getByText("$42.00")).toBeInTheDocument();
  expect(screen.getByText("Currently unavailable")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /quick add/i })).not.toBeInTheDocument();
});
```

Add:

```tsx
it("card presents a canonical zero amount as Free", () => {
  const free = {
    ...catalog[0].variants[0],
    id: "free-card",
    sku: "FREE-CARD-SKU",
    price: { amount: 0, currencyCode: "USD" },
    availableForSale: true,
  };
  const product = { ...catalog[0], availability: "available" as const, variants: [free] };
  render(<ProductCard product={product} variant={free} />);

  expect(screen.getByText("Free")).toBeInTheDocument();
  expect(screen.queryByText("$0.00")).not.toBeInTheDocument();
  expect(screen.getByText("Available")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /quick add/i })).toBeEnabled();
});

it("card rejects product-level unavailability even when the variant flag is true", () => {
  const variant = { ...catalog[0].variants[0], availableForSale: true };
  const product = { ...catalog[0], availability: "unavailable" as const, variants: [variant] };
  render(<ProductCard product={product} variant={variant} />);

  expect(screen.getByText("Currently unavailable")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /quick add/i })).not.toBeInTheDocument();
});
```

- [ ] **Step 2: Verify RED**

Run `npm test -- src/components/product-presentation.test.tsx`.

Expected: FAIL because zero still renders `$0.00`, unavailable price is hidden, the label is generic, and product-level unavailability does not gate the card.

- [ ] **Step 3: Implement ProductCard**

Use these catalog imports:

```ts
import {
  formatVariantPrice,
  getActivePurchasableVariant,
  getCurrencyVariant,
  isPurchasableVariant,
} from "@/lib/catalog-public";
```

Replace the component with:

```tsx
export function ProductCard({ product, variant: resolvedVariant }: { product: Product; variant?: ProductVariant | null }) {
  const addProduct = useCartStore((state) => state.addProduct);
  const variant = resolvedVariant === undefined
    ? getActivePurchasableVariant(product) ?? getCurrencyVariant(product)
    : resolvedVariant ?? undefined;
  const purchasable = product.availability === "available" && isPurchasableVariant(variant);
  const price = formatVariantPrice(variant);

  return <article className="product-card">
    <div className="product-image-wrap">
      <Link href={`/products/${product.handle}`}>
        <Image src={product.image} alt={product.imageAlt} width={product.imageWidth} height={product.imageHeight} />
      </Link>
      {purchasable && <button className="quick-add" onClick={() => variant && addProduct(product, variant)}>Quick add</button>}
    </div>
    <div className="product-meta">
      <span>{product.categoryLabel}</span>
      {product.projectHours && <span>{product.projectHours}</span>}
    </div>
    <Link className="product-title-link" href={`/products/${product.handle}`}><h3>{product.title}</h3></Link>
    <div className="product-purchase">
      {price && <strong className="product-price">{price}</strong>}
      <span className={`product-availability ${purchasable ? "is-available" : "is-unavailable"}`}>
        {purchasable ? "Available" : "Currently unavailable"}
      </span>
    </div>
  </article>;
}
```

Do not add a badge, SKU, variant title, stock quantity, or inferred product format.

- [ ] **Step 4: Verify GREEN and inspect the diff**

Run:

```powershell
npm test -- src/components/product-presentation.test.tsx src/components/shop-grid.test.tsx
git diff --check -- src/components/product-card.tsx src/components/product-presentation.test.tsx
```

Expected: focused tests pass and ShopGrid still passes the exact selected-currency variant. Do not stage or commit.

## Task 3: Product Detail Information and Purchase State

**Files:**
- Modify: `src/components/product-presentation.test.tsx`
- Modify: `src/components/product-detail.tsx`

**Contract:** Prefer a purchasable initial variant. If none is purchasable, retain the first structurally valid canonical variant for display-only price and Product reference context. Malformed variants never become selectable or addable. Existing verified option behavior remains unchanged.

- [ ] **Step 1: Write failing detail tests**

Replace assertions expecting a disabled `Unavailable` button with visible `Currently unavailable` text and no purchase button. Add:

```tsx
it("detail shows verified unavailable context without a disabled purchase button", () => {
  const unavailable = {
    ...catalog[0].variants[0],
    id: "unavailable-detail",
    sku: "UNAVAILABLE-DETAIL-SKU",
    price: { amount: 42, currencyCode: "USD" },
    availableForSale: false,
  };
  const product = { ...catalog[0], availability: "unavailable" as const, variants: [unavailable] };
  render(<ProductDetail product={product} />);

  expect(screen.getByText("$42.00")).toBeInTheDocument();
  expect(screen.getAllByText("Currently unavailable").length).toBeGreaterThan(0);
  expect(screen.getByText("Product reference")).toBeInTheDocument();
  expect(screen.getByText("UNAVAILABLE-DETAIL-SKU")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /add to cart|unavailable/i })).not.toBeInTheDocument();
});

it("detail adds the exact canonical zero-amount variant", () => {
  const free = {
    ...catalog[0].variants[0],
    id: "free-detail",
    sku: "FREE-DETAIL-SKU",
    price: { amount: 0, currencyCode: "USD" },
    availableForSale: true,
  };
  const product = { ...catalog[0], availability: "available" as const, variants: [free] };
  useCartStore.setState({ lines: [], open: false, message: null });
  render(<ProductDetail product={product} />);

  expect(screen.getByText("Free")).toBeInTheDocument();
  expect(screen.queryByText("$0.00")).not.toBeInTheDocument();
  expect(screen.getByText("Available")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Add to cart · Free" }));
  expect(useCartStore.getState().lines[0]).toMatchObject({
    variantId: "free-detail",
    sku: "FREE-DETAIL-SKU",
    price: 0,
    currencyCode: "USD",
  });
});
```

Update existing SKU tests to require the visible label `Product reference`. Preserve the meaningful multi-variant test and single-default selector-omission test.

- [ ] **Step 2: Verify RED**

Run `npm test -- src/components/product-presentation.test.tsx`.

Expected: FAIL because unavailable detail loses display-only variant context, the state is a disabled primary button, SKU uses the terse label, and zero renders `$0.00`.

- [ ] **Step 3: Implement ProductDetail behavior**

Use these catalog imports:

```ts
import {
  formatVariantPrice,
  getCurrencyVariant,
  getDefaultPurchasableVariant,
  getVerifiedOptionGroups,
  getVerifiedVariantLabel,
  isPurchasableVariant,
} from "@/lib/catalog-public";
```

Replace selection and price setup with:

```ts
const variants = product.variants;
const optionGroups = getVerifiedOptionGroups(product);
const initialVariant = getDefaultPurchasableVariant(product) ?? getCurrencyVariant(product);
const [selectedId, setSelectedId] = useState(initialVariant?.id ?? "");
const variant = variants.find((item) => item.id === selectedId) ?? initialVariant;
const purchasable = product.availability === "available" && isPurchasableVariant(variant);
const price = formatVariantPrice(variant);
```

Replace price/SKU markup with:

```tsx
<div className="detail-commerce-state">
  {price && <p className="detail-price">{price}</p>}
  <p className={`detail-availability ${purchasable ? "is-available" : "is-unavailable"}`}>
    {purchasable ? "Available" : "Currently unavailable"}
  </p>
</div>
{variant && <p className="variant-sku">
  <strong>Product reference</strong>
  <span>{variant.sku}</span>
</p>}
```

Replace the purchase row with:

```tsx
{purchasable && variant ? (
  <div className="buy-row">
    <button className="button" onClick={() => add(product, variant)}>
      {`Add to cart · ${price}`}
    </button>
  </div>
) : (
  <p className="unavailable-panel" aria-hidden="true">Currently unavailable</p>
)}
```

The primary detail state remains readable to assistive technology; the repeated action-region treatment is visual-only through `aria-hidden="true"`. Do not render a disabled purchase button.

- [ ] **Step 4: Verify GREEN and inspect the diff**

Run:

```powershell
npm test -- src/components/product-presentation.test.tsx src/store/cart-store.test.ts src/lib/cart.test.ts
git diff --check -- src/components/product-detail.tsx src/components/product-presentation.test.tsx
```

Expected: free/paid actions add exact canonical identity; unavailable/malformed variants never enter cart. Do not stage or commit.

## Task 4: Editorial Grid CSS and Browser-Measured Alignment

**Files:**
- Modify: `qa/production-storefront.spec.js`
- Modify: `src/app/globals.css`

**Contract:** Cards in one CSS Grid row stretch equally. Internal rows are image, metadata, flexible full title, then price/availability. Product detail reduces excessive top space and aligns image/information columns.

- [ ] **Step 1: Add failing production browser assertions before CSS**

After the existing desktop Shop card-count assertion, add:

```js
await page.goto(`${baseURL}/shop/crochet`, { waitUntil: "networkidle" });
await expect(page.locator(".product-card")).toHaveCount(20);
await expect(page.locator(".product-card").filter({ hasText: "$0.00" })).toHaveCount(0);
await expect(page.locator(".product-card").filter({ hasText: "Free" }).first()).toBeVisible();

const firstRowAlignment = await page.locator(".product-card").evaluateAll((cards) => cards.slice(0, 4).map((card) => {
  const image = card.querySelector(".product-image-wrap").getBoundingClientRect();
  const meta = card.querySelector(".product-meta").getBoundingClientRect();
  const title = card.querySelector(".product-title-link").getBoundingClientRect();
  const purchase = card.querySelector(".product-purchase").getBoundingClientRect();
  return {
    imageTop: Math.round(image.top),
    metaTop: Math.round(meta.top),
    titleTop: Math.round(title.top),
    purchaseBottom: Math.round(purchase.bottom),
  };
}));

for (const key of ["imageTop", "metaTop", "titleTop", "purchaseBottom"]) {
  expect(new Set(firstRowAlignment.map((item) => item[key])).size).toBe(1);
}
```

Update the stable unavailable card assertion to require `Currently unavailable`, then add:

```js
await page.goto(`${baseURL}/products/crochet-victoria-sponge`, { waitUntil: "networkidle" });
await expect(page.getByText("Currently unavailable").first()).toBeVisible();
await expect(page.getByText("Product reference")).toBeVisible();
await expect(page.getByRole("button", { name: /add to cart|unavailable/i })).toHaveCount(0);
await assertPageHealth(page);
```

In the mobile scenario after loading `/shop`, add:

```js
const firstMobileRow = await page.locator(".product-card").evaluateAll((cards) => cards.slice(0, 2).map((card) => ({
  top: Math.round(card.getBoundingClientRect().top),
  bottom: Math.round(card.getBoundingClientRect().bottom),
  purchaseBottom: Math.round(card.querySelector(".product-purchase").getBoundingClientRect().bottom),
})));
expect(new Set(firstMobileRow.map((item) => item.top)).size).toBe(1);
expect(new Set(firstMobileRow.map((item) => item.bottom)).size).toBe(1);
expect(new Set(firstMobileRow.map((item) => item.purchaseBottom)).size).toBe(1);
```

- [ ] **Step 2: Build and verify browser RED**

Run `npm run build`, serve `out` at `http://localhost:4173`, then use the established cached Playwright CLI:

```powershell
$env:QA_BASE_URL='http://localhost:4173'
$env:NODE_PATH='C:\Users\app\AppData\Local\npm-cache\_npx\420ff84f11983ee5\node_modules'
& 'D:\Program Files\nodejs\node.exe' 'C:\Users\app\AppData\Local\npm-cache\_npx\420ff84f11983ee5\node_modules\@playwright\test\cli.js' test qa/production-storefront.spec.js --workers=1 --grep 'desktop storefront|mobile filter'
```

Expected: old semantics fail before Tasks 1-3, then measured purchase baselines still fail before CSS. If the cached path changes, use the no-save bootstrap in `design-qa.md` without retaining a lockfile change.

- [ ] **Step 3: Implement scoped Editorial Grid styles**

Merge these rules into existing product selectors rather than leaving contradictions:

```css
.product-card{display:grid;grid-template-rows:auto auto minmax(min-content,1fr) auto;align-self:stretch;min-width:0}
.product-title-link{display:block;min-width:0}
.product-card h3{line-height:1.18;margin:9px 0 14px}
.product-purchase{align-self:end;display:grid;gap:5px;padding-top:12px;border-top:1px solid rgba(36,72,58,.16)}
.product-price{font-size:15px;line-height:1.3}
.product-availability{font-size:9px;line-height:1.4;letter-spacing:.08em;text-transform:uppercase;color:#716a60}
.product-availability.is-available{color:var(--forest)}
.product-card:focus-within .product-image-wrap img{transform:scale(1.025)}

.product-page{padding-top:62px}
.product-layout{align-items:start}
.product-gallery{background:#f1f1ef}
.product-gallery>img{display:block;width:100%;height:auto;object-fit:contain}
.product-info{padding-top:0;min-width:0}
.detail-commerce-state{display:flex;align-items:baseline;justify-content:space-between;gap:20px;margin:24px 0 12px}
.detail-price{font-size:24px;font-weight:700;margin:0}
.detail-availability{font-size:10px;letter-spacing:.1em;text-transform:uppercase;margin:0;color:#716a60}
.detail-availability.is-available{color:var(--forest)}
.variant-sku{display:flex;justify-content:space-between;gap:20px;padding:12px 0;border-top:1px solid #d7d0c5;font-size:11px;margin:0 0 24px}
.variant-sku strong{text-transform:uppercase;letter-spacing:.08em;font-size:9px}
.unavailable-panel{border:1px solid #a9a195;padding:17px 20px;margin:24px 0;color:#5f5a53;text-align:center;text-transform:uppercase;letter-spacing:.08em;font-size:11px}
```

Extend responsive blocks:

```css
@media(max-width:1000px){.product-layout{gap:5vw}}
@media(max-width:640px){
  .product-page{padding-top:42px}
  .product-layout{grid-template-columns:1fr;gap:34px}
  .product-info h1{font-size:clamp(46px,15vw,64px)}
  .detail-commerce-state{align-items:flex-start;flex-direction:column;gap:8px}
  .product-purchase{padding-top:10px}
  .product-price{font-size:14px}
}
```

Preserve existing reduced-motion rules and the mobile two-column Shop grid.

- [ ] **Step 4: Rebuild and verify browser GREEN**

Run a fresh `npm run build`, restart the clean static server, and rerun the two focused Playwright scenarios using the command above.

Expected: focused scenarios pass and build still reports 126/126 pages.

- [ ] **Step 5: Inspect the task diff**

Run `git diff --check -- src/app/globals.css qa/production-storefront.spec.js` and inspect `git diff` for those two files. Do not stage or commit.

## Task 5: Full Verification, Visual Evidence, and Independent Review

**Files:**
- Modify: `design-qa.md`
- Refresh: `qa/screenshots/production-shop-1440x1000.png`
- Refresh: `qa/screenshots/production-shop-390x844.png`
- Refresh: `qa/screenshots/production-product-1440x1000.png`
- Create: `qa/screenshots/production-product-unavailable-1440x1000.png`

- [ ] **Step 1: Run the complete unit/component suite**

Run `npm test`.

Expected: every current test passes. Record fresh file/test counts from output rather than reusing the handoff count.

- [ ] **Step 2: Run typecheck and production build**

Run:

```powershell
npm run typecheck
npm run build
```

Expected: typecheck exits 0; build exits 0 and generates 126/126 static pages.

- [ ] **Step 3: Run the complete production browser suite**

Serve the fresh `out` directory at `http://localhost:4173`, then run:

```powershell
$env:QA_BASE_URL='http://localhost:4173'
$env:NODE_PATH='C:\Users\app\AppData\Local\npm-cache\_npx\420ff84f11983ee5\node_modules'
& 'D:\Program Files\nodejs\node.exe' 'C:\Users\app\AppData\Local\npm-cache\_npx\420ff84f11983ee5\node_modules\@playwright\test\cli.js' test qa/production-storefront.spec.js --workers=1
```

Expected: 3/3 pass with no console errors, page errors, overflow, focus failures, image failures, stale identity, non-English text, blank support fields, cart/checkout regression, or reduced-motion regression.

- [ ] **Step 4: Capture and inspect visual evidence**

Recapture through the production suite:

- `qa/screenshots/production-shop-1440x1000.png`
- `qa/screenshots/production-shop-390x844.png`
- `qa/screenshots/production-product-1440x1000.png`

Capture `qa/screenshots/production-product-unavailable-1440x1000.png` from the canonical unavailable Victoria Sponge route after confirming the page has no purchase button.

Inspect original-resolution before/after pairs in the same visual inspection call:

- `C:\Users\app\AppData\Local\Temp\codex-clipboard-3caef268-d2a9-4653-8c3a-cb594c784ab7.png` beside refreshed desktop Shop.
- `C:\Users\app\AppData\Local\Temp\codex-clipboard-5c0799f0-08cc-43e3-96ac-b763ae2bd1c6.png` beside refreshed Product Detail.
- Refreshed desktop and mobile Shop together.

Reject loading, clipping, horizontal overflow, misalignment, `$0.00`, generic `Unavailable`, invented data, stale images, or wrong-state captures.

- [ ] **Step 5: Update the durable QA record**

Append `Product presentation alignment — 2026-07-13` to `design-qa.md`, recording:

- Editorial Grid direction and screenshot paths.
- Positive, zero, unavailable, and malformed price presentation.
- Measured desktop/mobile alignment.
- Product Detail alignment and Product reference behavior.
- Preservation of canonical IDs/SKUs, variants, currencies, images, raw catalog, sourcing evidence, footer, policies, U.S. checkout, 7-day return rule, reduced motion, and browser-local checkout.
- Fresh test/typecheck/build/Playwright counts and screenshot inspection.
- `scraped-pending-license` publication blocker and legal/operational launch review.

- [ ] **Step 6: Run independent review against the approved spec**

Give the independent reviewer:

- `docs/superpowers/specs/2026-07-13-leangel-vonix-product-presentation-alignment-design.md`
- This implementation plan.
- Base SHA `94efa2e`.
- The complete working-tree diff, tests, and refreshed screenshots.
- Review priorities: no invented catalog facts; correct price/availability separation; canonical SKU/cart behavior; footer/policies preservation; English-only copy; accessibility; responsive alignment; no external side-effect claims.

Fix each Critical or Important finding with a focused failing test first, rerun focused GREEN, and re-review until none remain. Record Minor findings accurately.

- [ ] **Step 7: Run final evidence gates after the last review fix**

Run fresh:

```powershell
npm test
npm run typecheck
npm run build
git diff --check
git status --short --branch
```

Rerun the complete 3-scenario Playwright suite if review changed runtime code, CSS, visitor copy, tests, or browser QA.

Expected:

- Fresh tests pass with recorded counts.
- Typecheck exits 0.
- Build generates 126/126 pages.
- Playwright passes 3/3 when required.
- Diff check has no whitespace errors.
- Only intended local spec/plan/code/test/QA files and preserved temporary directories appear.
- Nothing is staged or committed.

## Plan Self-Review Result

- **Spec coverage:** Price semantics, free/unavailable presentation, canonical SKU, card/detail alignment, meaningful-variant preservation, responsive behavior, accessibility, browser QA, screenshots, rights status, and independent review all have explicit tasks.
- **TDD order:** Tasks 1-3 require focused RED before logic. Task 4 adds browser measurements before CSS and verifies RED/GREEN on a fresh static export.
- **Type consistency:** `formatVariantPrice(variant: ProductVariant | undefined): string | null` is the only new interface and is consistent in both components.
- **Data safety:** No task edits catalog or sourcing evidence. Zero is interpreted only as the canonical numeric amount; no format or stock fact is inferred.
- **Operational safety:** No external service or side-effect claim is added; checkout remains browser-local.
- **Authorization:** Commit steps are omitted because commits were not authorized.
- **Placeholder scan:** No incomplete or deferred implementation step remains.
