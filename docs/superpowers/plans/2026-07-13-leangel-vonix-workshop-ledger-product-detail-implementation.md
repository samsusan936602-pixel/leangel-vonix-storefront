# LEANGEL VONIX Workshop Ledger Product Detail Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply the approved `$9.90 USD` merchant overrides and redesign every product detail page into the selected editorial title-band and workshop-ledger layout without inventing catalog, support, fulfillment, or licensing facts.

**Architecture:** Complete the separately approved catalog-override projection first so every surface consumes one effective canonical variant. Then refactor the existing `ProductDetail` component into semantic heading, purchase-summary, gallery, narrative, and disclosure regions, while retaining the existing cart store and verified variant helpers. Add only merchant-config-derived service and return facts, and use responsive CSS ordering rather than duplicated purchase controls.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Zustand, CSS, Vitest, Testing Library, Playwright, static export.

**Authorization note:** The user prohibited staging, commits, merge, reset, clean, push, pull requests, deployment, and external commercial services. Commit steps are replaced with read-only Git checkpoints. Existing `.playwright-cli/`, `test-results/`, user files, raw catalog evidence, and sourcing ledgers must remain untouched.

---

## File Structure

- Execute `docs/superpowers/plans/2026-07-13-leangel-vonix-merchant-price-overrides-implementation.md`: create the typed override configuration and immutable catalog projection, then wire it into the effective public catalog.
- Modify `src/components/product-presentation.test.tsx`: specify the new heading-band, ledger, source-backed description, conditional facts, policy disclosure, canonical purchase payload, and unavailable state.
- Modify `src/components/product-detail.tsx`: implement the workshop-ledger hierarchy with one purchase control and merchant-config-derived disclosure text.
- Modify `src/app/globals.css`: implement the selected option 2 desktop proportions, sticky ledger, intrinsic image behavior, native disclosure styling, and mobile content order.
- Modify `qa/production-storefront.spec.js`: assert desktop geometry, mobile order, `$9.90` available/unavailable states, policy links, disclosure behavior, accessibility, and page health.
- Modify `design-qa.md`: record target-versus-render comparisons, issues, fixes, and final visual acceptance.
- Refresh `qa/screenshots/production-product-1440x1000.png`, `qa/screenshots/production-product-unavailable-1440x1000.png`, and `qa/screenshots/production-product-390x844.png`: retain browser evidence for the redesigned state.

## Prerequisite: Complete the approved merchant price projection

- [ ] **Step 1: Execute the merchant price override plan with strict TDD**

Follow every unchecked step in `docs/superpowers/plans/2026-07-13-leangel-vonix-merchant-price-overrides-implementation.md`, including its focused RED/GREEN tests, effective-catalog assertions, production browser assertions, and read-only Git checkpoints.

Expected result:

```text
15 affected variants
effective amount: 9.9
effective currency: USD
available: 9
unavailable: 6
raw src/data/real-catalog.json: byte-for-byte unedited
```

- [ ] **Step 2: Verify the prerequisite independently of UI formatting**

Run:

```powershell
npm test -- --run src/lib/catalog-overrides.test.ts src/lib/catalog.test.ts
git diff -- src/data/real-catalog.json
```

Expected: the focused tests pass and Git prints no diff for `src/data/real-catalog.json`.

## Task 1: Specify the workshop-ledger component contract

**Files:**
- Modify: `src/components/product-presentation.test.tsx`

- [ ] **Step 1: Add a failing hierarchy and merchant-disclosure test**

Add this test inside `describe("visitor-safe product presentation", ...)`:

```tsx
it("renders the editorial heading before a canonical workshop purchase ledger", () => {
  const product = {
    ...catalog[0],
    tagline: "A verified source-backed description.",
    materials: undefined,
    includes: undefined,
  };

  const { container } = render(<ProductDetail product={product} />);
  const headingBand = container.querySelector(".product-heading-band");
  const workshop = container.querySelector(".product-workshop");
  const ledger = container.querySelector(".product-ledger");

  expect(headingBand).toBeInTheDocument();
  expect(workshop).toBeInTheDocument();
  expect(ledger).toBeInTheDocument();
  expect(headingBand?.compareDocumentPosition(workshop!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(within(headingBand!).getByRole("heading", { level: 1, name: product.title })).toBeInTheDocument();
  expect(within(ledger!).getByText("Product reference")).toBeInTheDocument();
  expect(within(ledger!).getByText("A verified source-backed description.")).toBeInTheDocument();

  const service = screen.getByRole("group", { name: "Shipping and returns" });
  expect(within(service).getByText("United States service")).toBeInTheDocument();
  expect(within(service).getByText("Return requests within 7 calendar days after delivery")).toBeInTheDocument();
  expect(within(service).getByRole("link", { name: "Shipping Policy" })).toHaveAttribute("href", "/policies/shipping");
  expect(within(service).getByRole("link", { name: "Returns and Refunds" })).toHaveAttribute("href", "/policies/refund");
  expect(screen.queryByText(/need help/i)).not.toBeInTheDocument();
  expect(screen.queryByText(/product details/i)).not.toBeInTheDocument();
});
```

Update the Testing Library import to include `within`:

```ts
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
```

- [ ] **Step 2: Add a failing conditional-content test**

Add:

```tsx
it("renders only verified populated facts and disclosures", () => {
  const product = {
    ...catalog[0],
    skillLevel: "beginner" as const,
    projectHours: "2 hours",
    includes: ["Verified pattern"],
    materials: ["Verified thread"],
  };

  render(<ProductDetail product={product} />);

  expect(screen.getByText("Skill level")).toBeInTheDocument();
  expect(screen.getByText("2 hours")).toBeInTheDocument();
  expect(screen.getByRole("group", { name: "Included" })).toBeInTheDocument();
  expect(screen.getByRole("group", { name: "Materials" })).toBeInTheDocument();
  expect(screen.getByText("Verified pattern")).toBeInTheDocument();
  expect(screen.getByText("Verified thread")).toBeInTheDocument();
  expect(screen.queryByText(/review|rating|stock count|guarantee/i)).not.toBeInTheDocument();
});
```

- [ ] **Step 3: Run the component test to verify RED**

Run:

```powershell
npm test -- --run src/components/product-presentation.test.tsx
```

Expected: FAIL because `.product-heading-band`, `.product-workshop`, `.product-ledger`, and the merchant policy disclosure do not exist.

## Task 2: Implement the semantic workshop-ledger component

**Files:**
- Modify: `src/components/product-detail.tsx`

- [ ] **Step 1: Add merchant configuration and keep canonical variant resolution**

Add the merchant import and preserve all existing catalog-public helpers:

```tsx
import { merchant } from "@/config/merchant";
```

After `hasVariantChoice`, derive only approved merchant copy:

```tsx
const serviceCountry = merchant.serviceCountries.join(", ");
const returnWindow = merchant.returnWindowDays;
const description = product.tagline || product.description;
```

- [ ] **Step 2: Replace the component return tree with the approved hierarchy**

Use this semantic structure while retaining the existing verified variant buttons and cart callback:

```tsx
return <main className="product-page">
  <header className="product-heading-band">
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <Link href="/shop">Shop</Link><span aria-hidden="true">/</span>
      <Link href={`/shop/${product.category}`}>{product.categoryLabel}</Link><span aria-hidden="true">/</span>
      <span aria-current="page">{product.title}</span>
    </nav>
    <p className="eyebrow">{product.categoryLabel}</p>
    <h1>{product.title}</h1>
  </header>

  <div className="product-workshop">
    <div className="product-gallery">
      <Image src={product.image} alt={product.imageAlt} width={product.imageWidth} height={product.imageHeight} priority />
    </div>

    <section className="product-ledger" aria-label="Product purchase information">
      <div className="product-purchase-summary">
        <div className="detail-commerce-state">
          {price && <p className="detail-price">{price}</p>}
          <p className={`detail-availability ${purchasable ? "is-available" : "is-unavailable"}`}>
            {purchasable ? "Available" : "Currently unavailable"}
          </p>
        </div>

        {purchasable && variant
          ? <div className="buy-row"><button className="button" onClick={() => add(product, variant)}>{`Add to cart · ${price}`}</button></div>
          : <p className="unavailable-panel">Currently unavailable</p>}

        {variant && <p className="variant-sku"><strong>Product reference</strong><span>{variant.sku}</span></p>}
      </div>

      <div className="product-narrative">
        {description && <p className="tagline">{description}</p>}

        {(hasSkill || hasTime) && <div className="detail-facts">
          {hasSkill && <span><strong>Skill level</strong>{product.skillLevel?.replace("-", " ")}</span>}
          {hasTime && <span><strong>Project time</strong>{product.projectHours}</span>}
        </div>}

        {hasVariantChoice && <fieldset className="variant-options">
          <legend>Options</legend>
          {optionGroups.length > 0 && <div className="variant-option-groups">
            {optionGroups.map((group) => <span key={group.name}><strong>{group.name}</strong>{group.values.join(", ")}</span>)}
          </div>}
          <div className="variant-option-list">
            {variants.map((option) => <button
              key={option.id}
              type="button"
              className="variant-choice"
              aria-pressed={option.id === variant?.id}
              disabled={!isPurchasableVariant(option) || product.availability !== "available"}
              onClick={() => setSelectedId(option.id)}
            >{option.id === variant?.id && <Check aria-hidden="true" />} {getVerifiedVariantLabel(option)}</button>)}
          </div>
        </fieldset>}

        {Boolean(product.includes?.length) && <details><summary>Included</summary><ul>{product.includes?.map((item) => <li key={item}>{item}</li>)}</ul></details>}
        {Boolean(product.materials?.length) && <details><summary>Materials</summary><p>{product.materials?.join(", ")}</p></details>}

        <details className="service-disclosure">
          <summary>Shipping and returns</summary>
          <div className="service-disclosure-content">
            <p><strong>{serviceCountry} service</strong></p>
            <p>Return requests within {returnWindow} calendar days after delivery</p>
            <p><Link href="/policies/shipping">Shipping Policy</Link><Link href="/policies/refund">Returns and Refunds</Link></p>
          </div>
        </details>
      </div>
    </section>
  </div>
</main>;
```

Use native `<details>` elements as implicit groups; do not add a duplicate floating or mobile CTA. Keep `supportEmail` and `supportHours` entirely unreferenced.

- [ ] **Step 3: Run the component test to verify GREEN**

Run:

```powershell
npm test -- --run src/components/product-presentation.test.tsx
```

Expected: all product-presentation tests pass, including canonical cart payload, meaningful variant selection, no empty facts, and unavailable-product purchase blocking.

- [ ] **Step 4: Run catalog and cart regression tests**

Run:

```powershell
npm test -- --run src/lib/catalog.test.ts src/store/cart-store.test.ts
```

Expected: effective canonical prices, variant IDs, SKUs, currency, availability, and local cart behavior pass unchanged.

## Task 3: Implement the selected desktop and mobile visual system

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: Add the desktop title band and workshop grid**

Append a clearly labeled product-detail block after the current product overrides so later rules deliberately supersede legacy `.product-layout` declarations:

```css
.product-page{padding:0 0 120px}
.product-heading-band{padding:72px 4.2vw 64px;border-bottom:1px solid #d7d0c5}
.product-heading-band .breadcrumbs{margin:0 0 48px}
.product-heading-band .eyebrow{margin:0 0 16px;color:var(--forest)}
.product-heading-band h1{max-width:1100px;margin:0;font-family:var(--font-display);font-size:clamp(64px,8vw,116px);font-weight:400;line-height:.86;letter-spacing:-.025em}
.product-workshop{display:grid;grid-template-columns:minmax(0,1.16fr) minmax(420px,.84fr);gap:0;padding:72px 4.2vw 0;align-items:start}
.product-gallery{display:block;min-width:0;background:#f1f0ed;overflow:hidden}
.product-gallery>img{display:block;width:100%;height:auto;object-fit:contain}
.product-ledger{position:sticky;top:118px;max-width:650px;padding:8px 0 0 clamp(42px,5vw,84px);border-left:1px solid #d7d0c5}
.product-purchase-summary{display:grid;gap:20px}
.product-ledger .detail-commerce-state{padding:0 0 20px}
.product-ledger .buy-row{margin:0}
.product-ledger .button{min-height:56px;width:100%}
.product-ledger .variant-sku{margin:0;padding:0 0 24px;border-bottom:1px solid #d7d0c5}
.product-narrative{padding-top:28px}
.product-narrative .tagline{margin:0 0 30px;font-size:clamp(22px,2vw,29px);line-height:1.42}
.product-ledger details{margin:0;padding:20px 0;border-top:1px solid #d7d0c5}
.product-ledger details:last-child{border-bottom:1px solid #d7d0c5}
.product-ledger summary{display:flex;justify-content:space-between;align-items:center;min-height:44px;font-family:var(--font-sans);font-size:11px;font-weight:600;letter-spacing:.11em;text-transform:uppercase;cursor:pointer}
.product-ledger summary::after{content:"+";font-size:18px;font-weight:400}
.product-ledger details[open] summary::after{content:"−"}
.service-disclosure-content{display:grid;gap:10px;padding:8px 0 4px;color:#5f5a53;font-size:13px;line-height:1.6}
.service-disclosure-content p{margin:0}
.service-disclosure-content p:last-child{display:flex;flex-wrap:wrap;gap:10px 22px}
.service-disclosure-content a{text-decoration:underline;text-underline-offset:3px}
```

- [ ] **Step 2: Add focus and responsive order rules**

Append:

```css
.product-heading-band a:focus-visible,.product-ledger a:focus-visible,.product-ledger summary:focus-visible{outline:3px solid var(--apricot);outline-offset:4px}
@media(max-width:900px){
  .product-heading-band{padding:54px 4.2vw 44px}
  .product-heading-band .breadcrumbs{margin-bottom:34px}
  .product-heading-band h1{font-size:clamp(54px,13vw,86px)}
  .product-workshop{display:flex;flex-direction:column;padding-top:44px}
  .product-ledger{display:contents}
  .product-purchase-summary{order:1;margin-bottom:34px;padding-left:0;border-left:0}
  .product-gallery{order:2;width:100%}
  .product-narrative{order:3;width:100%;padding-top:38px}
}
@media(max-width:640px){
  .product-page{padding-bottom:90px}
  .product-heading-band{padding:44px 18px 36px}
  .product-heading-band .breadcrumbs{gap:7px;margin-bottom:28px;overflow-wrap:anywhere}
  .product-heading-band h1{font-size:clamp(48px,15vw,68px);line-height:.9}
  .product-workshop{padding:32px 18px 0}
  .product-purchase-summary{margin-bottom:28px}
  .product-ledger .detail-commerce-state{align-items:baseline;flex-direction:row;gap:16px}
  .product-ledger .button{min-height:48px}
  .product-narrative .tagline{font-size:23px}
  .service-disclosure-content p:last-child{flex-direction:column;align-items:flex-start}
}
```

Do not add gradients, shadows, rounded cards, fake gallery assets, inline SVG, CSS illustrations, or non-source imagery.

- [ ] **Step 3: Run component tests and typecheck**

Run:

```powershell
npm test -- --run src/components/product-presentation.test.tsx
npm run typecheck
```

Expected: focused tests and typecheck pass.

- [ ] **Step 4: Read-only Git checkpoint**

Run:

```powershell
git diff --check
git status --short
```

Expected: no whitespace errors; user files and untracked `.playwright-cli/` and `test-results/` remain present and unmodified by cleanup commands.

## Task 4: Specify production browser geometry and behavior

**Files:**
- Modify: `qa/production-storefront.spec.js`

- [ ] **Step 1: Replace obsolete Free assertions with effective-price assertions**

On the crochet catalog route, replace the `Free` expectation with:

```js
await expect(page.locator(".product-card").filter({ hasText: "Free" })).toHaveCount(0);
await expect(page.locator(".product-card").filter({ hasText: "$9.90" }).first()).toBeVisible();
```

- [ ] **Step 2: Add a desktop workshop-ledger assertion helper**

Add:

```js
async function expectWorkshopLedger(page) {
  const heading = page.locator(".product-heading-band");
  const workshop = page.locator(".product-workshop");
  const gallery = page.locator(".product-gallery");
  const ledger = page.locator(".product-ledger");
  const [headingBox, workshopBox, galleryBox, ledgerBox] = await Promise.all([
    heading.boundingBox(), workshop.boundingBox(), gallery.boundingBox(), ledger.boundingBox(),
  ]);

  expect(headingBox).not.toBeNull();
  expect(workshopBox).not.toBeNull();
  expect(galleryBox).not.toBeNull();
  expect(ledgerBox).not.toBeNull();
  expect(headingBox.y + headingBox.height).toBeLessThanOrEqual(workshopBox.y + 1);
  expect(galleryBox.x + galleryBox.width).toBeLessThan(ledgerBox.x);
  expect(ledgerBox.y).toBeGreaterThanOrEqual(workshopBox.y);
  await expectHorizontalBounds(page, heading);
  await expectHorizontalBounds(page, workshop);
}
```

- [ ] **Step 3: Add available and unavailable `$9.90` product assertions**

Use the approved affected routes:

```js
await page.goto(`${baseURL}/products/crochet-mini-crochet-embellishment`, { waitUntil: "networkidle" });
await expect(page.locator(".product-heading-band").getByRole("heading", { level: 1, name: "Mini Crochet embellishment" })).toBeVisible();
await expect(page.locator(".product-ledger").getByText("$9.90", { exact: true })).toBeVisible();
await expect(page.locator(".product-ledger").getByText("Available", { exact: true })).toBeVisible();
await expect(page.locator(".product-ledger").getByText("PAT0974", { exact: true })).toBeVisible();
await expect(page.locator(".product-ledger").getByRole("button", { name: "Add to cart · $9.90" })).toBeEnabled();
await expectWorkshopLedger(page);

const shippingAndReturns = page.getByRole("group", { name: "Shipping and returns" });
await shippingAndReturns.locator("summary").click();
await expect(shippingAndReturns.getByText("United States service")).toBeVisible();
await expect(shippingAndReturns.getByText("Return requests within 7 calendar days after delivery")).toBeVisible();
await expect(shippingAndReturns.getByRole("link", { name: "Shipping Policy" })).toHaveAttribute("href", "/policies/shipping");
await expect(shippingAndReturns.getByRole("link", { name: "Returns and Refunds" })).toHaveAttribute("href", "/policies/refund");

await page.getByRole("button", { name: "Add to cart · $9.90" }).click();
const affectedCart = page.getByRole("dialog", { name: "Shopping cart" });
await expect(affectedCart).toContainText("$9.90");
await expect(affectedCart).toContainText("PAT0974");

await page.goto(`${baseURL}/products/crochet-victoria-sponge`, { waitUntil: "networkidle" });
await expect(page.locator(".product-ledger").getByText("$9.90", { exact: true })).toBeVisible();
await expect(page.locator(".product-ledger").getByText("Currently unavailable").first()).toBeVisible();
await expect(page.getByRole("button", { name: /add to cart|unavailable/i })).toHaveCount(0);
```

- [ ] **Step 4: Add mobile DOM-order and overflow assertions**

At 390 x 844 on the Mini Crochet route, add:

```js
const mobileOrder = await page.locator(".product-workshop").evaluate((workshop) => {
  const summary = workshop.querySelector(".product-purchase-summary");
  const image = workshop.querySelector(".product-gallery");
  const narrative = workshop.querySelector(".product-narrative");
  const top = (node) => Math.round(node.getBoundingClientRect().top);
  return [top(summary), top(image), top(narrative)];
});
expect(mobileOrder[0]).toBeLessThan(mobileOrder[1]);
expect(mobileOrder[1]).toBeLessThan(mobileOrder[2]);
await expectWithinViewport(page, page.getByRole("button", { name: "Add to cart · $9.90" }));
await assertPageHealth(page);
```

- [ ] **Step 5: Build and run browser tests to verify RED, then GREEN after implementation**

Run the build before testing the isolated static export:

```powershell
npm run build
npx playwright test qa/production-storefront.spec.js
```

Expected after implementation: 126/126 static pages and all 3 production Playwright tests pass. Use the already approved Playwright workflow; do not attach to or terminate the user's existing localhost process.

## Task 5: Visual comparison and design QA

**Files:**
- Modify: `design-qa.md`
- Refresh: `qa/screenshots/production-product-1440x1000.png`
- Refresh: `qa/screenshots/production-product-unavailable-1440x1000.png`
- Refresh: `qa/screenshots/production-product-390x844.png`

- [ ] **Step 1: Capture the exact target state**

At 1440 x 1024, capture `/products/crochet-mini-crochet-embellishment` after closing the cart and leaving disclosures closed. At 390 x 844, capture the same route at scroll position 0. Capture the unavailable Victoria Sponge route at 1440 x 1024.

- [ ] **Step 2: Compare reference and implementation in one visual input**

Open these together in the same visual review:

```text
C:\Users\app\.codex\generated_images\019f5ac5-696f-7031-9b5a-81798a06602e\exec-ede0433a-3f02-463d-b164-2ae6aee57f63.png
D:\codex-project\web8\qa\screenshots\production-product-1440x1000.png
```

Judge title-band height, title scale, image-to-ledger proportion, ledger divider, CTA prominence, sticky offset, whitespace, image distortion, text clipping, and unsupported generated content. The production header and source-backed content intentionally override invented concept labels.

- [ ] **Step 3: Record and fix every visible P0/P1/P2 issue**

Append a dated iteration table to `design-qa.md` with columns `Viewport`, `Priority`, `Finding`, `Fix`, and `Result`. Rebuild and recapture after each CSS or component fix. Do not accept cropped titles, stretched images, misaligned ledgers, horizontal overflow, inaccessible focus, duplicated CTAs, or empty disclosure rows.

- [ ] **Step 4: Re-run the comparison after fixes**

Compare the same reference and refreshed production screenshot together again. Expected: no unresolved P0/P1/P2 mismatch except documented intentional differences: real navigation, no `Need help?`, no empty Product details, and mobile purchase-summary-first ordering.

## Task 6: Full verification and independent review

**Files:**
- Modify only if findings require fixes: files already listed above

- [ ] **Step 1: Run the complete automated verification suite**

Run:

```powershell
npm test
npm run typecheck
npm run build
npx playwright test qa/production-storefront.spec.js
```

Expected:

```text
All Vitest tests pass
TypeScript exits 0
126/126 static pages generated
3/3 production Playwright tests pass
```

- [ ] **Step 2: Verify prohibited data and publication boundaries**

Run:

```powershell
git diff -- src/data/real-catalog.json config/catalog-sources.json
rg -n "driver.?license|bank|entity.?id|supportEmail|supportHours|Need help|paid|email sent|shipped|reserved|fulfilled" src/components/product-detail.tsx
rg -n "scraped-pending-license" src/data/real-catalog.json docs
```

Expected: no raw catalog/source diff; no sensitive or unsupported text in the product detail; licensing status remains recorded as `scraped-pending-license` and launch blockers remain documented.

- [ ] **Step 3: Request independent read-only review**

Ask the existing independent reviewer to inspect the final diff against both approved specs, with emphasis on canonical data, merchant-only facts, visitor-facing English, semantic accessibility, desktop/mobile hierarchy, unsupported claims, raw evidence preservation, and test sufficiency. The reviewer must not edit files.

- [ ] **Step 4: Address findings with TDD and repeat verification**

For each actionable finding, first add or tighten a failing component/browser assertion, then make the minimal implementation fix, rerun the focused test, and finally repeat the complete suite from Step 1.

- [ ] **Step 5: Final read-only Git checkpoint**

Run:

```powershell
git diff --check
git status --short --branch
git diff --stat
```

Expected: no whitespace errors; branch remains `codex/adult-craft-store`; no staging, commits, reset, clean, merge, push, PR, deployment, or deletion of `.playwright-cli/` and `test-results/` occurred.
