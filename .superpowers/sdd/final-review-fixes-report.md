# Final Review Fixes Report

Date: 2026-07-13
Base: `f0441dc`

## Implemented

- Added pure catalog-authoritative cart reconciliation for hydration and adapter confirmation. Catalog handle/variant identity, current purchasability, canonical copy/price/currency/image, malformed input, stale entries, unavailable variants, tampering, and currency boundaries are covered.
- Added shared purchasable/default variant selection. Quick add selects the first valid purchasable variant; product detail selects and adds explicit valid variants with the selected price.
- Replaced the material allow-list with deterministic catalog-derived slug/label options used by parsing, filtering, counts, and chips.
- Added checkout submission locking, disabled pending state, accessible focused form-level failure, retained inputs/cart, and retry recovery.
- Added bounded exact-shape confirmation parsing and refresh restoration; malformed/excessive confirmations are removed.
- Replaced flagged cart/accessibility copy and expanded copy/browser guards.
- Removed `catalogDataForTesting` from the public catalog module; raw JSON fixtures now live behind `src/test/catalog-fixtures.ts`.
- Extended browser QA with confirmation reload recovery and the new forbidden-copy terms.

## TDD evidence

Initial focused RED command:

`npm test -- src/lib/cart.test.ts src/components/product-presentation.test.tsx src/lib/catalog-filters.test.ts src/components/checkout-form.test.tsx src/lib/visitor-copy.test.ts`

Expected failures: missing `reconcileCartLines`; unavailable-first variant rendered unavailable; unknown materials produced no options; duplicate checkout activation called the adapter twice; confirmation was not restored; accessibility rendered `Before launch`.

Focused GREEN command:

`npm test -- src/lib/cart.test.ts src/store/cart-store.test.ts src/components/product-presentation.test.tsx src/lib/catalog-filters.test.ts src/components/shop-grid.test.tsx src/components/checkout-form.test.tsx src/lib/visitor-copy.test.ts src/lib/catalog-public.test.ts src/lib/catalog.test.ts`

Result: 9 files passed, 73 tests passed.

Additional reconciliation RED: `npm test -- src/lib/cart.test.ts` failed 1/9 because a tampered first-line currency discarded a later canonical line. GREEN after separating shape parsing from visitor-currency normalization: 1 file passed, 9/9 tests.

## Verification evidence

- Full tests: `npm test` — 11 files passed, 84 tests passed.
- Typecheck: `npm run typecheck` — exit 0.
- Build: `npm run build` — exit 0, 126/126 static pages.
- Browser: `QA_BASE_URL=http://localhost:3002 ... playwright test qa/production-storefront.spec.js --reporter=line` — final fresh run 3/3 passed in 22.3s.
- Screenshot inspection: desktop cart, mobile cart, and refreshed confirmation accepted; no blank, clipped, loading, or wrong-state evidence.

## Browser/debugging note

Port 3001 was occupied by an unrelated Python directory server and returned a directory listing. A fresh `serve out` instance on port 3002 proved the failure environmental; the unchanged QA suite then passed.

## Concerns

- No external payment, server order, email, inventory, shipment, or fulfillment service exists or was tested, per approved scope.

## Second final-review wave — 2026-07-13

Implemented:

- Stored confirmation restoration now occurs only when the reconciled cart is empty. A live cart removes the old confirmation and renders checkout.
- Added shared `getActivePurchasableVariant(product, currency?)`; currency discovery, filtering, sorting, price facets, ShopGrid card resolution, card display, and Quick add now use only the same structurally valid available variant.
- `addProduct` treats the caller variant as an ID request only, resolves that ID inside `product.variants`, and uses canonical title, price, currency, and availability.

RED command:

`npm test -- src/components/checkout-form.test.tsx src/store/cart-store.test.ts src/lib/catalog-public.test.ts src/components/shop-grid.test.tsx`

Result: 4 expected failures — old confirmation rendered over a live cart; active resolver missing; ShopGrid passed no active variant; tampered variant price/currency/title entered the cart.

GREEN command:

`npm test -- src/components/checkout-form.test.tsx src/store/cart-store.test.ts src/lib/catalog-public.test.ts src/lib/catalog-filters.test.ts src/components/shop-grid.test.tsx src/components/product-presentation.test.tsx`

Result: 6 files passed, 52 tests passed.

Fresh full verification:

- Additional RED: `npm test -- src/lib/catalog-filters.test.ts` proved a no-currency product with only an unavailable variant was still included. GREEN requires an active purchasable variant in every filtering context.
- `npm test`: 11 files passed, 90 tests passed.
- `npm run typecheck`: exit 0.
- `npm run build`: exit 0, 126/126 static pages.
- Playwright browser RED: stale QA expected unavailable `Victoria Sponge` to remain in USD results; resolver correctly removed it.
- Playwright browser GREEN: final fresh run 3/3 passed in 24.7s, including completed order → refresh confirmation → add another item → revisit checkout and see a new checkout form.
- Inspected recaptured desktop/mobile shop evidence; 82 USD results, consistent cards, no clipping/loading defects.

## Final targeted unavailable-product fix — 2026-07-13

- Split structural currency matching (`getCurrencyVariant`) from active purchasing (`getActivePurchasableVariant`).
- Ordinary category/search browsing requires a structurally valid currency-matching variant and preserves unavailable products.
- Price filters and price facets require purchasable variants. Low/high price sorts keep unavailable products after all priced products.
- ShopGrid passes the preferred purchasable variant or structurally valid unavailable fallback to ProductCard; unavailable cards show no price from another currency and no Quick add.

RED:

`npm test -- src/lib/catalog-public.test.ts src/lib/catalog-filters.test.ts src/components/product-presentation.test.tsx`

Result: 3 expected failures — structural resolver missing, unavailable ordinary result removed, unavailable product absent from sorted results.

GREEN:

`npm test -- src/lib/catalog-public.test.ts src/lib/catalog-filters.test.ts src/components/product-presentation.test.tsx src/components/shop-grid.test.tsx`

Result: 4 files passed, 48 tests passed.

Final verification:

- `npm test`: 11 files passed, 93 tests passed.
- `npm run typecheck`: exit 0.
- `npm run build`: exit 0, 126/126 static pages.
- Playwright: 3/3 passed in 21.0s; `Victoria Sponge` visible, `Unavailable`, zero Quick add; repeat-checkout scenario retained.
- Collection screenshot evidence inspected; ordinary USD count restored to 97 and unavailable presentation remains honest.
