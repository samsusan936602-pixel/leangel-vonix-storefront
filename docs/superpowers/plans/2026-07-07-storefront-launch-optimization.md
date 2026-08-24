# LEANGEL VONIX Storefront Launch Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the LEANGEL VONIX static storefront from a solid demo into a launch-grade, high-conversion independent-store preview with premium motion, complete shopper flows, stronger service pages, and policy content that is ready for merchant/legal review.

**Architecture:** Keep the site static and backend-free, but make every key commerce surface feel real through local state, localStorage, deterministic mock data, and explicit preview boundaries. Build a reusable motion layer first, then apply it across hero, PLP, PDP, cart, checkout, account, policy, and support flows. Policies remain content-driven from `src/lib/policies.ts`, with stricter schema fields and tests to prevent missing legal/service basics.

**Tech Stack:** Next.js 15, React 19, TypeScript, CSS modules via `src/app/globals.css`, Playwright smoke tests, Node test runner, static catalog/localStorage.

## Global Constraints

- Project directory: `D:\codex-project\web5`.
- Read before editing: `D:\codex-project\LESSONS_LEARNED.md`, `docs/PROJECT_RULES.md`, `docs/LESSONS_LEARNED.md`, `package.json`, `src/lib/catalog.ts`, `src/lib/types.ts`, `src/lib/commerce-contracts.ts`, `src/lib/policies.ts`.
- Keep LEANGEL VONIX positioned as premium athletic / court energy / carbon tech / pickle-lime accent.
- Static preview only: no real payment, no real order, no real account, no real address validation.
- All controls must either work locally or be explicitly marked preview.
- Do not expose `sourceUrl`, `supplier`, `licenseStatus`, `permissionStatus`, or internal notes in public catalog.
- Do not use supplier names in public UI or marketing copy.
- Do not claim USA Pickleball approval, official partnership, injury prevention, or guaranteed performance unless supported by real data.
- Respect `prefers-reduced-motion`; every automatic motion needs pause or reduced-motion fallback.
- Do not stretch images. Product cards must keep fixed row tracks.
- Before final handoff run: `npm test`, `npm run test:storefront`, `npm run typecheck`, `npm run build`, `npm run test:e2e`.

---

## Current Assessment

The storefront already has a strong base: 60-product catalog, category pages, search, PDP, local cart, checkout preview, account preview, and policy pages. It is acceptable as a static demo foundation.

It is not yet launch-grade as a professional independent-store presentation because:

- Motion is too sparse and feels decorative, especially the hero speed-line effect. Current animation mostly consists of reveal, hover scale, drawer transitions, and two moving lime lines.
- There is no site-wide motion language: no scroll-triggered section choreography, no product interaction feedback, no cart add animation, no PDP gallery transition, no checkout/account form state motion, and no filter/search result transition.
- Key independent-store surfaces are still thin: forgot password, account dashboard, order status, returns portal, warranty registration, wishlist, size/fit guide, FAQ, About/brand story, newsletter, and support routing are missing or underdeveloped.
- Policies are directionally good for a demo, but not enough for real launch. They need merchant identity, exact support contact, fulfillment timelines, return initiation instructions, refund timing, privacy processors, cookie categories, data request process, accessibility feedback process, and legal review notes.
- The live-ready asset rule is unresolved: temporary imported/generated images can remain for local preview, but final customer-facing launch should replace any third-party branded or supplier-origin visible marks with owned, licensed, or generated assets.
- Search overlay currently includes a stray character in result metadata (`路`), which should be removed.

---

## Task 1: Baseline Audit And Test Locks

**Files:**
- Modify: `scripts/tests/storefront-requirements.test.mjs`
- Modify: `scripts/playwright-smoke.mjs`
- Create: `scripts/playwright-visual-audit.mjs`
- Create: `test-results/launch-audit/`

**Interfaces:**
- Produces a repeatable audit matrix for desktop `1440x900` and mobile `390x844`.
- Produces tests that fail when required launch pages, policy fields, or motion primitives are missing.

- [ ] Add failing tests for required launch pages.

Required routes:

```txt
/account
/account/orders
/account/addresses
/account/warranty
/account/password
/order-status
/wishlist
/about
/faq
/size-guide
/contact
/policies/shipping
/policies/returns-refunds
/policies/warranty
/policies/privacy
/policies/terms
/policies/accessibility
/policies/do-not-sell-share
/policies/cookie-preferences
```

Expected test behavior:

```bash
npm test
```

Expected before implementation: FAIL because several routes do not exist.

- [ ] Add a policy completeness test.

Each policy should expose:

```ts
effectiveDate: string;
lastUpdated: string;
summary: string;
sections: { heading: string; body: string[] }[];
reviewNote: "Merchant/legal review required before live commerce";
```

Expected before implementation: FAIL because the current policy schema lacks dates and review note.

- [ ] Add a motion contract test.

Assert source contains:

```txt
prefers-reduced-motion
motionPaused
useInView
data-motion
motion-reveal
cart-add-feedback
```

Expected before implementation: FAIL because only partial motion primitives exist.

- [ ] Add Playwright coverage for account, order status, wishlist, FAQ, and policy pages.

Commands:

```bash
npm run test:e2e
```

Expected before implementation: FAIL on missing routes.

- [ ] Create `scripts/playwright-visual-audit.mjs`.

Capture:

```txt
home
category paddles
PDP
cart drawer
checkout
account sign-in
account register
order status
wishlist
FAQ
shipping policy
privacy policy
mobile home
mobile PDP
mobile account
mobile checkout
```

Expected output folder:

```txt
test-results/launch-audit/
```

- [ ] Commit after red tests are confirmed.

---

## Task 2: Build A Real Motion System

**Files:**
- Create: `src/hooks/useInView.ts`
- Create: `src/components/MotionReveal.tsx`
- Modify: `src/app/globals.css`
- Modify: `src/components/StorefrontClient.tsx`
- Modify: `src/components/ProductCard.tsx`
- Modify: `src/components/ProductDetailClient.tsx`
- Modify: `src/components/CartDrawer.tsx`

**Interfaces:**
- `useInView<T extends Element>(options?: IntersectionObserverInit): [React.RefObject<T | null>, boolean]`
- `<MotionReveal as="section" className="" delay={0}>...</MotionReveal>`
- CSS attributes: `[data-motion="visible"]`, `[data-motion="hidden"]`

- [ ] Write a failing unit/source test that requires `src/hooks/useInView.ts` and `src/components/MotionReveal.tsx`.

- [ ] Implement `useInView`.

Rules:

```ts
// Must not run IntersectionObserver during SSR.
// Must return visible=true when prefers-reduced-motion is active.
// Must disconnect observer on cleanup.
```

- [ ] Implement `MotionReveal`.

Required behavior:

```tsx
<MotionReveal className="section" delay={120}>
  <h2>Best sellers</h2>
</MotionReveal>
```

Outputs:

```html
data-motion="hidden|visible"
style="--motion-delay: 120ms"
```

- [ ] Add global motion tokens to `globals.css`.

Required tokens:

```css
:root {
  --ease-out-premium: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-sport: cubic-bezier(0.2, 0.8, 0.2, 1);
  --duration-fast: 160ms;
  --duration-medium: 360ms;
  --duration-slow: 720ms;
}
```

- [ ] Add `motion-reveal` classes for fade/slide/clip reveal.

Reduced motion:

```css
@media (prefers-reduced-motion: reduce) {
  .motion-reveal,
  [data-motion] {
    animation: none !important;
    transition: none !important;
    transform: none !important;
  }
}
```

- [ ] Commit after `npm test` and `npm run typecheck` pass.

---

## Task 3: Replace Low-Quality Hero Motion

**Files:**
- Modify: `src/components/StorefrontClient.tsx`
- Modify: `src/app/globals.css`
- Optional create: `src/components/HeroCourtMotion.tsx`

**Interfaces:**
- `<HeroCourtMotion paused={motionPaused} />`

- [ ] Replace the current two lime speed lines with a layered court-energy motion system.

Required visible effects:

```txt
1. Slow image push-in or parallax on hero court image.
2. Paddle edge highlight sweep.
3. Ball trail with 3-5 faint afterimage streaks.
4. CTA/product strip entrance tied to hero content.
5. Pause button controls all automatic hero motion.
```

- [ ] Ensure first viewport still shows brand, product signal, CTA, and next shopping content hint.

- [ ] Add reduced-motion fallback where all hero motion is static but still polished.

- [ ] Add Playwright screenshot assertions that hero is nonblank and CTA is clickable.

- [ ] Commit after e2e confirms hero CTA click is not blocked.

---

## Task 4: Add Commerce Microinteractions

**Files:**
- Modify: `src/components/ProductCard.tsx`
- Modify: `src/components/ProductDetailClient.tsx`
- Modify: `src/components/CartDrawer.tsx`
- Modify: `src/components/StorefrontProvider.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Add `lastAddedLineId` or equivalent local UI feedback state in `StorefrontProvider`.
- CSS class: `.cart-add-feedback`

- [ ] Add product card hover/focus polish.

Required:

```txt
Image lift without stretching.
CTA row remains aligned.
Keyboard focus uses same visual priority as hover.
```

- [ ] Add add-to-cart feedback.

Required:

```txt
Button state changes to "Added".
Cart count pulses once.
Cart drawer line highlights newly added item.
No fake backend success message.
```

- [ ] Add PDP gallery crossfade.

Required:

```txt
Variant selection updates image with a short fade/scale transition.
Thumbnail active state animates.
No layout shift.
```

- [ ] Add cart drawer line enter/remove transitions.

Required:

```txt
New lines slide/fade in.
Removed lines do not leave stale totals.
Reduced motion disables transitions.
```

- [ ] Commit after e2e covers add/update/remove and checkout navigation.

---

## Task 5: Improve Category, Search, And Finder Interactions

**Files:**
- Modify: `src/components/CategoryClient.tsx`
- Modify: `src/components/SearchClient.tsx`
- Modify: `src/components/SiteHeader.tsx`
- Modify: `src/components/StorefrontClient.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Shared result transition classes: `.results-grid`, `.results-grid[data-updating="true"]`

- [ ] Animate category/filter result updates without moving card row tracks.

- [ ] Add active filter summary chips with clear buttons.

- [ ] Improve empty states with recommendation cards, not only text.

- [ ] Fix `SiteHeader` search result metadata so it reads `LEANGEL VONIX · Category`, not `LEANGEL VONIX 路 Category`.

- [ ] Add search overlay keyboard behavior.

Required:

```txt
Escape closes dialog.
Focus moves into search input when opened.
Close button returns focus to search trigger.
```

- [ ] Commit after Playwright verifies search open, type, result click, empty state, and Escape close.

---

## Task 6: Add Missing Independent-Store Pages

**Files:**
- Create: `src/app/about/page.tsx`
- Create: `src/app/faq/page.tsx`
- Create: `src/app/size-guide/page.tsx`
- Create: `src/app/order-status/page.tsx`
- Create: `src/app/wishlist/page.tsx`
- Create: `src/app/account/orders/page.tsx`
- Create: `src/app/account/addresses/page.tsx`
- Create: `src/app/account/warranty/page.tsx`
- Create: `src/app/account/password/page.tsx`
- Create: `src/components/OrderStatusClient.tsx`
- Create: `src/components/WishlistClient.tsx`
- Modify: `src/components/SiteHeader.tsx`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Wishlist localStorage key: `leangel-vonix-wishlist`.
- Order status preview accepts email + order number but never validates real orders.
- Password page accepts email and shows local preview state.

- [ ] Add About page.

Content:

```txt
Brand story, court energy, carbon-tech product focus, no supplier names, no official-partner claims.
```

- [ ] Add FAQ page.

Sections:

```txt
Product selection
Shipping preview
Returns
Warranty
Account preview
Checkout preview
Privacy choices
```

- [ ] Add Size/Fit guide.

Sections:

```txt
Grip size guide
Paddle weight class guide
Apparel size chart
Bag capacity guide
Ball pack/count guide
```

- [ ] Add Order Status preview.

Required copy:

```txt
No real order lookup is performed.
No email is sent.
No shipping carrier is contacted.
```

- [ ] Add Wishlist preview.

Required:

```txt
Add/remove from product card and PDP.
Persist in localStorage.
Wishlist page shows saved items.
Empty state recommends best sellers.
```

- [ ] Expand Account area.

Pages:

```txt
Orders preview
Saved addresses preview
Warranty cases preview
Forgot/reset password preview
```

- [ ] Update nav/footer so important pages are discoverable without cluttering primary nav.

- [ ] Commit after route tests and e2e pass.

---

## Task 7: Harden Checkout Preview And Service Flows

**Files:**
- Modify: `src/components/CheckoutClient.tsx`
- Modify: `src/lib/commerce-contracts.ts`
- Modify: `src/app/globals.css`
- Modify: `scripts/playwright-smoke.mjs`

**Interfaces:**
- Checkout step state: `"contact" | "shipping" | "payment" | "review"`.
- Promo preview state: local only, allowed codes hard-coded.

- [ ] Convert checkout preview into a multi-step flow.

Steps:

```txt
Contact
Shipping
Payment preview
Review
```

- [ ] Add explicit preview boundaries in every step.

Required:

```txt
No payment is collected.
No real order is created.
No address validation is performed.
No tax is finalized.
```

- [ ] Add promo code preview.

Allowed local codes:

```txt
DINK10 = 10% off preview
FREESHIP = free shipping preview
```

- [ ] Add shipping method preview.

Options:

```txt
Standard 5-8 business days
Expedited 2-4 business days
```

- [ ] Add review step with disabled/preview place-order button.

Button label:

```txt
Preview only - no order will be placed
```

- [ ] Commit after e2e completes full checkout preview flow.

---

## Task 8: Upgrade Policies From Demo Copy To Review-Ready Store Policies

**Files:**
- Modify: `src/lib/policies.ts`
- Modify: `src/app/policies/[slug]/page.tsx`
- Modify: `src/app/policies/page.tsx`
- Modify: `src/components/PolicyActionClient.tsx`
- Modify: `src/app/layout.tsx`
- Modify: `scripts/tests/storefront-requirements.test.mjs`

**Interfaces:**
- `Policy` gains `effectiveDate`, `lastUpdated`, `reviewNote`, and optional `actionLabel`.
- Policy pages render dates and review note.

- [ ] Add policy metadata.

Each policy:

```ts
effectiveDate: "2026-07-07";
lastUpdated: "2026-07-07";
reviewNote: "Merchant/legal review required before live commerce";
```

- [ ] Shipping policy must include:

```txt
Processing time
Delivery estimate by method
Domestic regions
International availability
Delay notification and refund/cancellation path
Lost/damaged package reporting window
Carrier tracking expectation
Contact path
```

- [ ] Returns/refunds policy must include:

```txt
Return window
Eligible/ineligible item conditions
How to start a return
Return shipping responsibility
Inspection process
Refund destination
Refund timing
Exchanges
Defective/wrong item handling
```

- [ ] Warranty policy must include:

```txt
Covered products
Coverage period
Covered defects
Exclusions
Claim evidence needed
Remedy options
No performance or injury guarantee
```

- [ ] Privacy policy must include:

```txt
Data categories
Purpose of collection
Retention statement
Processors/service providers placeholder
Analytics/advertising statement
Customer rights
Request channel
Children/minors statement
Security statement
Region-specific note
```

- [ ] Terms must include:

```txt
Eligibility
Preview boundary
Product information
Pricing and availability
Order acceptance for future live store
Intellectual property
Acceptable use
Disclaimers
Limitation of liability placeholder for legal review
Governing law placeholder for merchant/legal review
```

- [ ] Accessibility statement must include:

```txt
WCAG 2.2 AA target
Known feedback channel
Response expectation
Keyboard/reduced motion commitment
Known limitations in static preview
```

- [ ] Do Not Sell / Cookie pages must include:

```txt
Global Privacy Control note
Sale/share opt-out
Targeted advertising opt-out
Analytics cookie choice
Marketing cookie choice
Local preview storage disclosure
Live consent platform integration requirement
```

- [ ] Contact page must include:

```txt
Support topics
Expected response window
Privacy/accessibility/warranty routing
Public-facing merchant contact placeholder to be replaced before launch
```

- [ ] Add Legal Notice page if operating entity requires it.

Route:

```txt
/policies/legal-notice
```

- [ ] Do not add Subscription Policy unless the catalog adds subscriptions.

- [ ] Commit after policy completeness tests pass.

---

## Task 9: Add Global Privacy And Cookie Banner Preview

**Files:**
- Create: `src/components/CookieBanner.tsx`
- Modify: `src/components/StorefrontProvider.tsx`
- Modify: `src/app/layout.tsx`
- Modify: `src/components/PolicyActionClient.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- localStorage key: `leangel-vonix-privacy`.
- Preferences type shared with `PolicyActionClient`.

- [ ] Add first-visit cookie banner.

Buttons:

```txt
Accept all preview
Reject optional
Customize
```

- [ ] Add customize panel.

Controls:

```txt
Necessary cookies always on
Analytics cookies
Marketing cookies
Sale/share opt-out
```

- [ ] Link banner to `/policies/privacy`, `/policies/cookie-preferences`, and `/policies/do-not-sell-share`.

- [ ] Ensure banner does not cover mobile sticky PDP CTA.

- [ ] Add e2e for save/reopen preference behavior.

- [ ] Commit after e2e and visual screenshots pass.

---

## Task 10: Asset And Brand Launch Safety Pass

**Files:**
- Modify: `src/lib/catalog.ts`
- Modify: `scripts/import-real-products.mjs`
- Modify: `scripts/tests/real-import.test.mjs`
- Modify/create assets under `public/images/imported/` or `public/images/generated/`

**Interfaces:**
- Public catalog image paths remain local.
- Public catalog still excludes source/supplier/internal fields.

- [ ] Audit every public image visible in home, PLP, PDP, cart, and checkout.

Reject for final launch:

```txt
Supplier logo visible
Third-party brand mark visible
Watermark
Low-res compression
Dimension labels
Contact-sheet collage
Stretched crop
Duplicate image posing as another product
```

- [ ] Keep current imported images only as local preview if the user accepts visible marks.

- [ ] For customer-facing launch mock, replace questionable images with owned, authorized, or generated assets.

- [ ] Add image manifest test.

Required:

```txt
Every product has unique primary image.
Every product has gallery.
Every image exists locally.
No public image path includes source/supplier naming.
```

- [ ] Commit after visual QA confirms no obvious third-party branding in customer-facing launch mode.

---

## Task 11: Add Conversion Trust Layers

**Files:**
- Modify: `src/components/StorefrontClient.tsx`
- Modify: `src/components/ProductDetailClient.tsx`
- Modify: `src/components/ProductCard.tsx`
- Create: `src/components/ReviewPreview.tsx`
- Create: `src/components/TrustBadges.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Static reviews are clearly product-review previews.
- No unverifiable claim such as official approval or guaranteed performance.

- [ ] Add review preview modules.

Required:

```txt
Average rating preview
3-5 realistic review snippets
No fake verified-purchase claim unless marked preview
```

- [ ] Add product Q&A preview on PDP.

Topics:

```txt
Grip sizing
Weight class
Shipping
Warranty
Return condition
```

- [ ] Add comparison/fit CTA from product cards to size guide and paddle finder.

- [ ] Add sticky trust band near checkout and cart.

Badges:

```txt
Static preview checkout
7-day return policy
Limited warranty
Privacy choices
```

- [ ] Commit after no policy/marketing prohibited claims appear in tests.

---

## Task 12: Accessibility, Keyboard, And Reduced-Motion QA

**Files:**
- Modify: `scripts/playwright-smoke.mjs`
- Create: `scripts/playwright-accessibility-smoke.mjs`
- Modify: `package.json` only if adding an accessibility dependency is approved.

**Interfaces:**
- Keyboard smoke covers search, mobile menu, cart, PDP variants, account tabs, cookie banner, and checkout steps.

- [ ] Add keyboard-only Playwright flow.

Checks:

```txt
Tab reaches major controls.
Enter/Space activates buttons.
Escape closes search/mobile menu/cart where applicable.
Focus is visible.
Focus is not trapped accidentally.
```

- [ ] Add reduced-motion Playwright context.

Required:

```ts
await page.emulateMedia({ reducedMotion: "reduce" });
```

Verify:

```txt
Hero motion paused/static.
No automatic animated line/ball motion.
Content remains visible.
```

- [ ] Optional: add `@axe-core/playwright` after approval.

- [ ] Commit after accessibility smoke passes.

---

## Task 13: Performance And Production Preview QA

**Files:**
- Modify: `scripts/playwright-visual-audit.mjs`
- Create: `scripts/check-production-preview.mjs`

**Interfaces:**
- Production preview must run from a clean `.next` build.

- [ ] Add clean build verification.

Command sequence:

```powershell
Remove-Item -LiteralPath .next -Recurse -Force
npm run build
npm run start -- -p 3020
```

- [ ] Add production URL smoke check.

Required pages:

```txt
/
/categories/paddles
/products/carbon-rally-pro-paddle
/cart
/checkout
/account
/order-status
/wishlist
/policies/privacy
```

- [ ] Run visual screenshots:

```txt
desktop 1440x900
mobile 390x844
```

- [ ] Manually inspect:

```txt
No overlapping controls.
No hidden sticky CTA.
No stretched images.
No low-quality visible animation.
No supplier names.
No forbidden claims.
```

- [ ] Commit after production preview e2e passes.

---

## Final Verification Checklist

Run in order:

```bash
npm test
npm run test:storefront
npm run typecheck
npm run build
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3020 npm run test:e2e
node scripts/playwright-visual-audit.mjs
node scripts/playwright-accessibility-smoke.mjs
```

Manual QA:

```txt
Desktop 1440x900:
- Home hero and first shopping section
- Category page
- Search
- PDP
- Cart
- Checkout preview
- Account sign-in/register
- Wishlist
- Order status
- Policy pages

Mobile 390x844:
- Header/menu/search
- Home hero
- Product cards
- PDP sticky CTA
- Cart drawer
- Checkout preview
- Account register
- Cookie banner
- Footer policies
```

Launch blockers:

```txt
Any supplier name visible in UI.
Any internal source field in public catalog.
Any claim of certification/approval without proof.
Any third-party logo/watermark in final customer-facing launch mode.
Any real-payment-looking checkout without preview boundary.
Any policy lacking contact path, fulfillment timing, return process, privacy rights, or review note.
Any motion that ignores reduced-motion.
Any mobile sticky control covering content.
```

---

## Suggested Execution Order For New Goal Mode

1. Task 1 baseline audit and failing tests.
2. Task 2 motion foundation.
3. Task 3 hero motion replacement.
4. Task 4 commerce microinteractions.
5. Task 5 category/search/finder interaction polish.
6. Task 6 missing independent-store pages.
7. Task 7 checkout/service flow hardening.
8. Task 8 policy hardening.
9. Task 9 privacy/cookie banner.
10. Task 10 asset launch safety.
11. Task 11 conversion trust layers.
12. Task 12 accessibility/reduced-motion QA.
13. Task 13 production preview QA.

Do not merge phases only because they look small. Each task has its own red/green verification and visual acceptance gate.
