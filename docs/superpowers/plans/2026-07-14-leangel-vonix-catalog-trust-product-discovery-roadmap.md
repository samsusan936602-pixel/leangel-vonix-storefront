# LEANGEL VONIX Catalog Trust and Product Discovery Follow-Up Roadmap

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to execute this roadmap task-by-task. Use `superpowers:test-driven-development` for every behavior change, `product-design:audit` before the visual phases, and `superpowers:requesting-code-review` before final verification. Do not use a worktree because the approved baseline includes intentional uncommitted work in the current workspace.

**Goal:** Add a factual catalog-rights/content audit, an accessible single-image enlargement experience, and deterministic same-category product discovery while preserving the approved Workshop Ledger product page and every canonical commerce boundary.

**Architecture:** Keep `src/data/real-catalog.json` and scraped evidence immutable. A read-only Node audit consumes the raw catalog plus an initially empty internal permission ledger and reports publication blockers without exposing them to visitors. The product route resolves deterministic related products from the existing effective public catalog. A focused client media-viewer owns only image-dialog state; the existing product detail component continues to own canonical variant selection and cart actions.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Zustand, CSS, Vitest, Testing Library, Playwright, static export, Node.js ESM.

**Current verified baseline:** `npm test` 162/162 passed; `npm run typecheck` passed; `npm run build` exported 126/126 pages; production Playwright 3/3 passed; independent review reported no findings. Re-establish this baseline in the new conversation because the working tree is intentionally dirty and the baseline commit alone does not contain all approved work.

**Authorization boundary:** Do not stage, commit, reinitialize, reset, clean, merge, push, create a pull request, deploy, or add an external service. Preserve all user files and the untracked `.playwright-cli/` and `test-results/` directories. No task in this roadmap authorizes commercial publication.

---

## Non-negotiable invariants

- Visitor-facing content remains English-only and uses public brand `LEANGEL VONIX`; the legal entity remains `LEANGEL VONIX INC`.
- Public merchant facts come only from `src/config/merchant.ts`. Unset support email and support hours remain absent.
- Service remains United States-only; checkout remains all 50 states plus Washington, D.C.; returns remain 7 calendar days after delivery.
- Variant IDs, SKUs, prices, currencies, selected options, and availability come only from the effective canonical catalog. Do not infer stock counts or new variants.
- Cart and checkout continue to reconcile canonical variant identity and remain browser-local. Do not claim payment, orders, email, inventory, carrier, shipping, or fulfillment side effects.
- Preserve the exact four footer groups, complete policy/service pages, accessibility behavior, reduced motion, raw catalog, source URLs, images, and sourcing evidence.
- Catalog rights remain `scraped-pending-license` until documentary permission is recorded. Legal and operational review remains required before launch.

## Files expected to change

### Phase A — internal audit and launch gate

- Create `config/catalog-permissions.json`
- Create `scripts/catalog-audit.mjs`
- Create `scripts/catalog-audit.test.mjs`
- Create `docs/catalog-rights-and-content-workflow.md`
- Modify `package.json`

### Phase B — canonical image enlargement

- Create `src/components/product-media-viewer.tsx`
- Create `src/components/product-media-viewer.test.tsx`
- Modify `src/components/product-detail.tsx`
- Modify `src/components/product-presentation.test.tsx`
- Modify `src/app/globals.css`

### Phase C — same-category discovery

- Create `src/lib/product-discovery.ts`
- Create `src/lib/product-discovery.test.ts`
- Create `src/components/related-products.tsx`
- Create `src/components/related-products.test.tsx`
- Modify `src/app/products/[handle]/page.tsx`
- Modify `src/app/globals.css`

### Integrated QA and documentation

- Modify `qa/production-storefront.spec.js`
- Modify `design-qa.md`
- Add focused desktop/mobile product screenshots under `qa/screenshots/`
- Create `.superpowers/sdd/catalog-trust-product-discovery-review.md`

## Task 0: Rehydrate the verified workspace safely

- [ ] **Step 1: Read the governing documents completely**

Read, in order:

```text
docs/HANDOFF-LEANGEL-VONIX.md
docs/superpowers/specs/2026-07-13-leangel-vonix-brand-variants-policies-design.md
docs/superpowers/plans/2026-07-13-leangel-vonix-brand-variants-policies-implementation.md
docs/superpowers/specs/2026-07-13-leangel-vonix-merchant-price-overrides-design.md
docs/superpowers/plans/2026-07-13-leangel-vonix-merchant-price-overrides-implementation.md
docs/superpowers/specs/2026-07-13-leangel-vonix-workshop-ledger-product-detail-design.md
docs/superpowers/plans/2026-07-13-leangel-vonix-workshop-ledger-product-detail-implementation.md
design-qa.md
.superpowers/sdd/final-review-fix-report.md
docs/superpowers/plans/2026-07-14-leangel-vonix-catalog-trust-product-discovery-roadmap.md
```

- [ ] **Step 2: Confirm branch, history, and preservation boundaries**

Run:

```powershell
Set-Location -LiteralPath 'D:\codex-project\web8'
git branch --show-current
git status --short --branch
git log -5 --oneline --decorate
git diff -- src/data/real-catalog.json data/scraped/license-audit.json
```

Expected: branch `codex/adult-craft-store`; all approved dirty files remain present; `.playwright-cli/` and `test-results/` remain untracked; the raw catalog and license audit have no diff.

- [ ] **Step 3: Run a fresh baseline before editing**

```powershell
npm test
npm run typecheck
npm run build
```

Expected: 162 tests pass, typecheck passes, and 126/126 static pages export. If this differs, stop implementation and use `superpowers:systematic-debugging`; do not overwrite the baseline.

## Task 1: Approve the narrow product-design contract

- [ ] **Step 1: Audit the current product experience without changing code**

Use `product-design:audit` against the accepted Workshop Ledger desktop and mobile screenshots and the current rendered routes. Inspect the existing tokens/components first. The audit scope is limited to:

1. discoverability and accessibility of “View larger image”;
2. placement and density of a `More in {Category}` section;
3. keyboard, focus, mobile reflow, and reduced-motion behavior.

Do not propose a new palette, typography system, card language, purchase hierarchy, gallery assets, ratings, trust badges, scarcity, or promotional claims.

- [ ] **Step 2: Use brainstorming and record the selected design**

Create `docs/superpowers/specs/2026-07-14-leangel-vonix-catalog-trust-product-discovery-design.md` and obtain user approval before Phase B or C code changes. The recommended contract is:

- Keep the current title band, Workshop Ledger grid, sticky purchase ledger, and canonical product image.
- Add one understated image trigger using the installed Phosphor `ArrowsOut` icon and English accessible name `View larger image`.
- Open the same canonical image in a full-viewport modal with `object-fit: contain`; add only a Phosphor close icon, backdrop, and optional short image caption from the existing `imageAlt`.
- Add `More in {product.categoryLabel}` below the full Workshop Ledger section using exactly four existing `ProductCard` components.
- Rank same-category purchasable products first, preserve canonical catalog order within each availability group, exclude the current product, and fill remaining slots with truthful unavailable products.

If approval changes this contract materially, update this roadmap before implementation. Do not create three visual variants unless the user asks for visual exploration; the accepted current product page is the visual target.

## Task 2: Specify the catalog audit in tests (RED)

**Files:**
- Create: `scripts/catalog-audit.test.mjs`

- [ ] **Step 1: Write fixture-driven failing tests**

Import the pure exports planned for `scripts/catalog-audit.mjs` and assert:

```js
import { describe, expect, it } from "vitest";
import { auditCatalog, isPublicationReady } from "./catalog-audit.mjs";

it("reports pending rights, truncated copy, and missing verified facts", () => {
  const report = auditCatalog([fixtureProduct], { schemaVersion: 1, records: [] });
  expect(report.products).toBe(1);
  expect(report.pendingRights).toEqual([fixtureProduct.handle]);
  expect(report.truncatedCopy).toEqual([fixtureProduct.handle]);
  expect(report.missingMaterials).toEqual([fixtureProduct.handle]);
  expect(isPublicationReady(report)).toBe(false);
});

it("requires copy, image, and commercial-publication evidence for readiness", () => {
  const incomplete = auditCatalog([fixtureProduct], permissionLedgerMissingOneScope);
  expect(isPublicationReady(incomplete)).toBe(false);
  const complete = auditCatalog([fixtureProduct], completePermissionLedger);
  expect(isPublicationReady(complete)).toBe(true);
});
```

Use synthetic fixtures only in the test file. Do not copy private identity evidence into fixtures.

- [ ] **Step 2: Verify the intended RED state**

```powershell
npm test -- --run scripts/catalog-audit.test.mjs
```

Expected: FAIL because `scripts/catalog-audit.mjs` and its exports do not exist.

## Task 3: Implement the read-only rights/content audit (GREEN)

**Files:**
- Create: `config/catalog-permissions.json`
- Create: `scripts/catalog-audit.mjs`
- Create: `docs/catalog-rights-and-content-workflow.md`
- Modify: `package.json`

- [ ] **Step 1: Create an honest empty permission ledger**

The complete initial file is:

```json
{
  "schemaVersion": 1,
  "records": []
}
```

Absence means pending. Never pre-populate approval, reviewer, license, scope, or evidence values.

- [ ] **Step 2: Implement pure audit functions and a guarded CLI**

`auditCatalog(products, ledger)` must return deterministic arrays of handles for:

- `pendingRights`
- `truncatedCopy` (`...` or `…` at the end of description/tagline)
- `missingDescription`
- `missingMaterials`
- `missingIncludes`
- `missingSkillLevel`
- `missingProjectHours`
- `invalidPermissionRecords`

A product is publication-ready only when one valid record for its handle has all three scopes: `copy`, `image`, and `commercial-publication`, plus non-empty `evidenceReference`, `reviewedBy`, and ISO `reviewedAt`. These are internal audit references only and must never be imported into `src/app`, `src/components`, or visitor output.

The direct CLI must read `src/data/real-catalog.json` and `config/catalog-permissions.json`. Default mode prints a human-readable report and exits `0`; `--format=json` prints JSON; `--require-publication-ready` exits nonzero while any blocker remains. It must never write catalog or evidence files.

- [ ] **Step 3: Add package scripts without reformatting unrelated entries**

Add:

```json
"catalog:audit": "node scripts/catalog-audit.mjs",
"catalog:audit:publication": "node scripts/catalog-audit.mjs --require-publication-ready"
```

- [ ] **Step 4: Document the permission workflow**

`docs/catalog-rights-and-content-workflow.md` must state:

- current measured baseline: 100/100 products are `scraped-pending-license`; 40 have truncated copy; 100 lack verified materials; 100 lack verified includes; 56 lack a specified skill level; 100 lack a specified project time;
- only documentary commercial-use permission may change a rights status;
- copy/image permissions are scoped separately;
- evidence references stay internal and must exclude driver-license, banking, entity-ID, or identity evidence;
- missing product facts remain omitted rather than inferred;
- launch remains blocked until this audit, legal review, and operational review pass.

- [ ] **Step 5: Verify GREEN and the intentional launch failure**

```powershell
npm test -- --run scripts/catalog-audit.test.mjs
npm run catalog:audit
npm run catalog:audit:publication
```

Expected: tests and normal audit pass; publication mode exits nonzero and clearly reports 100 pending products. A nonzero publication result is the correct gate, not a product defect.

- [ ] **Step 6: Verify evidence immutability**

```powershell
git diff -- src/data/real-catalog.json data/scraped/license-audit.json public/images
git diff --check
```

Expected: no raw catalog, scraped audit, or image diff; no whitespace errors.

## Task 4: Specify the media viewer in component tests (RED)

**Files:**
- Create: `src/components/product-media-viewer.test.tsx`
- Modify: `src/components/product-presentation.test.tsx`

- [ ] **Step 1: Test the isolated interaction contract**

Add tests that render `ProductMediaViewer` with one known canonical image and verify:

- the base image has the supplied `src`, dimensions, and alt text;
- `View larger image` opens `role="dialog"` named `Larger product image`;
- the dialog reuses the same image source and alt text;
- close button, Escape, and backdrop close the dialog;
- focus moves into the dialog, Tab remains trapped, and close restores focus to the trigger;
- document scrolling is locked only while open;
- no thumbnail strip, invented image, text-symbol icon, or duplicate purchase control renders.

- [ ] **Step 2: Add an integration assertion**

In `src/components/product-presentation.test.tsx`, assert `ProductDetail` renders exactly one enlargement trigger and that opening it does not change selected variant, SKU, price, availability, or cart payload.

- [ ] **Step 3: Verify RED**

```powershell
npm test -- --run src/components/product-media-viewer.test.tsx src/components/product-presentation.test.tsx
```

Expected: FAIL because the viewer component and trigger do not exist.

## Task 5: Implement the accessible canonical-image viewer (GREEN)

**Files:**
- Create: `src/components/product-media-viewer.tsx`
- Modify: `src/components/product-detail.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1: Build the focused client component**

The component accepts only `src`, `alt`, `width`, `height`, and `priority`. Reuse `next/image`, `ArrowsOut`, and `X` from `@phosphor-icons/react`. Use a semantic `role="dialog"`, `aria-modal="true"`, accessible names, a real button for close, and the established cart-drawer focus/scroll-lock pattern. Do not install a modal library.

- [ ] **Step 2: Integrate without moving commerce ownership**

Replace only the current image markup inside `.product-gallery` with `ProductMediaViewer`. Leave variant state, price formatting, product reference, availability, add-to-cart logic, merchant disclosure, and the rest of the Workshop Ledger hierarchy in `ProductDetail`.

- [ ] **Step 3: Style within the approved visual system**

Use the existing forest, cream, parchment, charcoal, and apricot tokens. The trigger must be at least 44×44 px, visibly keyboard-focusable, and unobtrusive over the image. The modal must fit the full image without cropping, allow close at every viewport, avoid horizontal overflow, and disable transition/animation under `prefers-reduced-motion: reduce`. Do not add gradients, shadows as decoration, rounded-card language, fake assets, or handcrafted SVG/CSS art.

- [ ] **Step 4: Verify focused GREEN**

```powershell
npm test -- --run src/components/product-media-viewer.test.tsx src/components/product-presentation.test.tsx
npm run typecheck
git diff --check
```

Expected: focused tests, typecheck, and whitespace check pass.

## Task 6: Specify deterministic related products (RED)

**Files:**
- Create: `src/lib/product-discovery.test.ts`
- Create: `src/components/related-products.test.tsx`

- [ ] **Step 1: Test the pure selector**

Specify `getRelatedProducts(product, limit = 4)` with these assertions:

- returns only the same `category`;
- excludes the current handle;
- returns at most four unique products;
- ranks products with a canonical purchasable variant before unavailable products;
- preserves original effective-catalog order within each group;
- returns canonical product objects without mutation;
- returns `[]` for a non-positive limit.

- [ ] **Step 2: Test the presentation component**

Render `RelatedProducts` with four catalog products and assert:

- heading `More in Crochet`;
- exactly four existing `ProductCard` articles;
- canonical links, price, SKU-derived cart behavior, and truthful availability remain delegated to `ProductCard`;
- no `Recommended for you`, popularity, rating, stock count, sale, or personalization claim appears.

- [ ] **Step 3: Verify RED**

```powershell
npm test -- --run src/lib/product-discovery.test.ts src/components/related-products.test.tsx
```

Expected: FAIL because the selector and component do not exist.

## Task 7: Implement same-category discovery (GREEN)

**Files:**
- Create: `src/lib/product-discovery.ts`
- Create: `src/components/related-products.tsx`
- Modify: `src/app/products/[handle]/page.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1: Implement the selector against the effective catalog**

Import `catalog` and canonical purchasability helpers. Filter same-category products, exclude the current handle, partition into purchasable and unavailable while retaining catalog order, concatenate, and slice to `limit`. Do not add behavioral tracking, recommendation scores, randomization, or external APIs.

- [ ] **Step 2: Keep route data flow server-side**

In `src/app/products/[handle]/page.tsx`, resolve:

```tsx
const relatedProducts = getRelatedProducts(product, 4);
```

Render `ProductDetail` followed by `RelatedProducts` in the route output. Do not import the entire catalog into a new client component.

- [ ] **Step 3: Reuse the existing card component**

`RelatedProducts` receives `categoryLabel` and `products`, renders a semantic labeled section, and maps directly to `ProductCard`. Do not duplicate card price or availability logic.

- [ ] **Step 4: Style the section as a continuation of Workshop Ledger**

Use the existing editorial section heading and product-card rules. Desktop: four aligned columns. Tablet: two or three columns as space allows. Mobile: two columns if the current accepted card width remains readable; otherwise one column, based on the approved Task 1 audit. Keep DOM order logical and avoid carousels or hidden horizontal overflow.

- [ ] **Step 5: Verify focused GREEN and canonical regressions**

```powershell
npm test -- --run src/lib/product-discovery.test.ts src/components/related-products.test.tsx src/components/product-presentation.test.tsx src/lib/catalog.test.ts src/lib/catalog-public.test.ts src/lib/cart.test.ts src/store/cart-store.test.ts
npm run typecheck
git diff --check
```

Expected: all focused tests pass; canonical IDs, SKUs, effective `$9.90` overrides, availability, and cart reconciliation remain unchanged.

## Task 8: Add production browser QA and visual evidence

**Files:**
- Modify: `qa/production-storefront.spec.js`
- Modify: `design-qa.md`
- Add: `qa/screenshots/production-product-viewer-1440x1024.png`
- Add: `qa/screenshots/production-product-discovery-1440x1200.png`
- Add: `qa/screenshots/production-product-discovery-390x844.png`

- [ ] **Step 1: Extend the existing production test, not a new runner**

Against an available `$9.90` product and an unavailable `$9.90` product, assert:

- one enlargement trigger, dialog open/close by button and Escape, same canonical image URL, focus restoration, body scroll lock/unlock;
- `More in Crochet` appears after `.product-workshop`, contains four unique non-current same-category links, and displays truthful available/unavailable states;
- Quick add is absent for unavailable cards; available Quick add adds the canonical SKU and price;
- desktop and 390 px mobile have no horizontal overflow, clipped controls, overlapping ledger, or hidden close button;
- keyboard focus is visible and reduced motion disables transitions;
- no console errors, failed images, mixed-language visitor copy, support email/hours, or side-effect claims appear.

- [ ] **Step 2: Build and serve the exact static export**

```powershell
npm run build
npx --yes serve out -l 4173
```

Reuse the documented cached `serve`/Playwright setup if already present; do not add Playwright to `package.json` or alter the lockfile.

- [ ] **Step 3: Run production QA**

```powershell
$env:QA_BASE_URL='http://127.0.0.1:4173'
npx playwright test qa/production-storefront.spec.js --workers=1
```

Expected: the complete production suite passes. The existing 3/3 suite may gain tests, so report the fresh final count rather than promising it remains 3.

- [ ] **Step 4: Perform Product Design comparison QA**

At matching viewports, compare the accepted Workshop Ledger reference and the new render together. Record visible differences and fixes in `design-qa.md`. Inspect screenshots at original resolution. A screenshot alone is not acceptance.

## Task 9: Run full verification and independent review

- [ ] **Step 1: Run all final gates fresh**

```powershell
npm test
npm run typecheck
npm run build
npm run catalog:audit
npm run catalog:audit:publication
git diff --check
git status --short --branch
git diff -- src/data/real-catalog.json data/scraped/license-audit.json public/images
```

Expected: unit/component tests, typecheck, build, normal audit, and diff checks pass; build remains 126/126 pages unless an intentional route change is documented; publication audit intentionally fails while permissions are pending; raw evidence/images have no diff; protected untracked directories remain present.

- [ ] **Step 2: Request an independent whole-range review**

Use `superpowers:requesting-code-review` with the complete dirty-worktree range and ask for Critical/Important/Minor findings covering:

- rights ledger truthfulness and internal-only boundary;
- canonical catalog, price override, variant, cart, and checkout integrity;
- modal accessibility, focus, scroll lock, reduced motion, and responsive behavior;
- deterministic discovery and absence of invented recommendation claims;
- English-only output, merchant facts, footer/policy preservation, and frontend-only claims;
- raw evidence preservation and launch-block language.

Write the result to `.superpowers/sdd/catalog-trust-product-discovery-review.md`. Resolve every accepted finding with focused RED/GREEN tests, rerun affected gates, and request a re-review until no findings remain.

- [ ] **Step 3: Hand off without prohibited Git operations**

Report:

- exact fresh test, typecheck, build page, browser QA, and audit results;
- the intentional nonzero publication gate and remaining permission/legal/operations blockers;
- changed files and screenshots;
- confirmation that no raw catalog/evidence, staging, commit, push, PR, deployment, or external service action occurred.

Do not claim the storefront is commercially launch-ready while `scraped-pending-license` remains.

---

## Ready-to-paste prompt for the new conversation

```text
Continue LEANGEL VONIX in D:\codex-project\web8 on branch codex/adult-craft-store.

First read docs/HANDOFF-LEANGEL-VONIX.md and docs/superpowers/plans/2026-07-14-leangel-vonix-catalog-trust-product-discovery-roadmap.md completely, then read every prerequisite document listed in Task 0. Inspect Git status and recent commits before editing. Preserve the existing dirty baseline and the untracked .playwright-cli/ and test-results/ directories. Do not reset, clean, reinitialize, stage, commit, merge, push, create a PR, deploy, or add external commercial services.

Execute the roadmap in order. Use @superpowers, strict TDD, and independent review. Use @product-design for the Task 1 audit and visual approval before changing the media viewer or related-products UI. Never invent or alter raw catalog facts, variants, stock, prices, materials, claims, images, permissions, or evidence. Keep visitor content English-only and preserve every merchant, policy, footer, accessibility, browser-local checkout, and launch-block invariant.

Do not claim completion without fresh full tests, typecheck, 126-page build verification, production browser QA, screenshot comparison, catalog audit, raw-evidence diff checks, and a no-findings independent re-review. Treat the failing publication-readiness command as the correct result until documented commercial-use permissions exist.
```
