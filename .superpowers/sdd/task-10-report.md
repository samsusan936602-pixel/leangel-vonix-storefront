# Task 10 Report: Real-Browser Storefront QA and Evidence

## Status

Complete. One approved carry-forward copy defect was fixed with strict RED/GREEN TDD, the production static export was exercised in fresh desktop/mobile browser journeys, all eight accepted screenshots were visually inspected, the internal design-QA record was updated, and final automated verification passed.

## Commit

Local commit `de2da0e` (`test: verify production storefront journey`). No push was performed.

## TDD evidence

- RED: `npm test -- src/components/shop-grid.test.tsx` failed 1/8 because the AUD price facet accessible name was `$40–59.99, 1 results` instead of `$40–59.99, 1 result`.
- Minimal fix: price facet labels now select `result` only for count 1 and `results` otherwise.
- GREEN: the same focused command passed 8/8.

## Browser target and commands

- Built with `npm run build`; Next.js generated the expected 126/126 static pages in `out`.
- Served the verified static export with `npx --yes serve out`; the tool selected `http://localhost:51911` because port 3001 was not selected by the serving process.
- Ran the existing authorized temporary Playwright package without adding a project dependency. Because npx's temporary runner did not expose `@playwright/test` to the repository spec's Node resolution, `NODE_PATH` was pointed at the npm temporary package directory and its `playwright.cmd` was invoked directly.
- Final browser command exercised `qa/production-storefront.spec.js`: 3/3 passed in 17.7s.

## Browser results

- Desktop 1440 × 1000: home, shop initial 24 cards, URL restoration and Back/Forward, product, quick add, cart, checkout empty-submit focus/error, valid checkout, and browser-session confirmation passed.
- Mobile 390 × 844: collection, filter dialog, cart drawer, Escape, focus restoration, Tab/Shift+Tab containment checks, body scroll lock/restoration, settled drawer viewport bounds, and sticky actions passed.
- Runtime: 0 console errors, 0 page errors, no document horizontal overflow, no forbidden visitor copy, no unavailable Quick add, no mixed-currency total, and positive natural dimensions for viewport-visible images.
- Reduced motion: checked transition durations were zero under `prefers-reduced-motion: reduce`.
- Visual review: all eight accepted images were opened at original resolution. An initial mobile-cart capture was rejected because it was taken mid-transition; the test was corrected to disable motion for evidence, then the settled capture was regenerated and accepted.

## Accepted screenshots

- `qa/screenshots/production-home-1440x1000.png`
- `qa/screenshots/production-shop-1440x1000.png`
- `qa/screenshots/production-product-1440x1000.png`
- `qa/screenshots/production-cart-1440x1000.png`
- `qa/screenshots/production-checkout-1440x1000.png`
- `qa/screenshots/production-confirmation-1440x1000.png`
- `qa/screenshots/production-shop-390x844.png`
- `qa/screenshots/production-cart-390x844.png`

## Final verification

- `npm test`: 11 files, 74/74 tests passed.
- `npm run typecheck`: exit 0, no TypeScript errors.
- `npm run build`: exit 0, compiled successfully, generated 126/126 static pages.
- Browser suite: 3/3 passed against the static export.

## Scope and concerns

- Checkout confirmation and persisted state are browser-local by approved design. No external payment, server order creation, email delivery, inventory reservation, shipment, or fulfillment side effect was tested or claimed.
- `.playwright-cli/`, `test-results/`, and this workflow report remain unstaged. No dependencies were added and no push was performed.

## Review follow-up — 2026-07-13

- Replaced the vacuous unavailable-card locator with a stable `Victoria Sponge` card invariant: exactly one matching card renders `Unavailable` and contains zero Quick add buttons.
- Added direct focus-trap evidence for both mobile dialogs. Each test now checks `document.activeElement` containment, initial focus on the first focusable control, Shift+Tab first-to-last wrap, and Tab last-to-first wrap.
- Strengthened scroll-lock evidence from non-zero recorded scroll positions: a real mouse-wheel attempt leaves `window.scrollY` unchanged while each dialog is open. The filter sticky action region and cart checkout action also have explicit viewport-bound geometry assertions.
- Scrolled the checkout `Place order` action into the 1440 × 1000 viewport before recapturing `production-checkout-1440x1000.png`; original-resolution inspection accepted the lower delivery, shipping, CTA, and footer state.
- Split singular facet copy into a dedicated component test. Mutation RED: with the prior always-plural implementation restored temporarily, the focused test failed on `$40–59.99, 1 results`. GREEN: restoring the count-aware implementation passed the focused test 1/1.
- The strengthened Playwright suite passed 3/3 against a freshly rebuilt 126-page static export. No new production behavior change was required because the stronger dialog and unavailable-card assertions passed the existing implementation.
- Review-fix commit: `f0441dc` (`test: strengthen storefront QA evidence`). No push was performed.
- Final verification after the review changes: Playwright 3/3 passed against the fresh static export; Vitest 11 files and 75/75 tests passed; `npm run typecheck` exited 0; `npm run build` exited 0 and generated 126/126 static pages.
