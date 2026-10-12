# Final Review Fix Wave

Fix every Important and associated Minor finding from the final whole-storefront review. Work against current HEAD `f0441dc` and preserve all global constraints in `docs/superpowers/plans/2026-07-13-production-storefront-frontend-implementation.md`.

## Required fixes

1. **Canonical cart reconciliation**
   - Add a pure catalog-authoritative reconciliation operation used during persisted hydration and before checkout/adapter confirmation.
   - Match by product handle and variant id; require current `canAddToCart`/purchasability.
   - Replace visitor-controlled title, variant title, price, currency, and image with current catalog values.
   - Reject/remove missing, unavailable, stale, malformed, currency-conflicting, or tampered lines.
   - Add RED/GREEN tests for stale product, unavailable variant, tampered price/currency/title, and safe checkout rejection.

2. **Consistent multi-variant purchasing**
   - Add a shared purchasable/default-variant selector.
   - Product card Quick add uses a valid default purchasable variant, not blindly index 0.
   - Product detail supports selecting among valid variants and displays/adds the selected variant price/id.
   - Cart insertion accepts the selected variant explicitly.
   - Add synthetic multi-variant RED/GREEN component and pure tests, including unavailable first variant with purchasable later variant.

3. **Truly dynamic material facets**
   - Derive material slug/label options from actual non-empty catalog values rather than the five static entries.
   - Counts, URL parsing, chips, and filtering must use those generated options and preserve deterministic ordering.
   - Add RED/GREEN tests for a previously unknown legitimate material.

4. **Checkout submission safety**
   - Add `isSubmitting`; ignore repeated activation and disable the button during submission.
   - Catch adapter failures, retain cart/fields, render and focus an accessible form-level error, and allow retry.
   - Add deferred/rejected adapter RED/GREEN tests proving one call and recovery.

5. **Confirmation refresh recovery**
   - Safely parse and validate the minimal sessionStorage confirmation during initialization.
   - Restore a valid confirmation after refresh; discard malformed, excessive, or wrong-shaped data.
   - Add component and browser refresh coverage.

6. **Remaining visitor copy**
   - Replace cart shipping/tax calculation claim with neutral truthful copy.
   - Remove `live commerce backend` wording from cart page.
   - Make `/accessibility` fully visitor-facing with no `before launch`, implementation, or internal testing instructions; retain Footer link only if the page is now suitable.
   - Expand rendered-copy tests and browser forbidden-copy checks for `before launch`, `backend`, `taxes calculated`, and linked visitor routes.

7. **Keep internal raw catalog private**
   - Remove `catalogDataForTesting` from public `src/lib/catalog.ts` exports.
   - Tests needing raw fixtures import JSON through a test-only helper/module or directly and cast to `CatalogProduct`.
   - Confirm visitor modules cannot import raw provenance from the storefront catalog module.

8. **QA and documentation**
   - Extend `qa/production-storefront.spec.js` for valid confirmation refresh and relevant integrated behaviors that can be exercised safely.
   - Update `design-qa.md` and recapture only screenshots whose visible state changes.
   - Do not expose internal limitations in visitor UI.

## Execution contract

- Strict TDD for each behavior: record the focused RED command/output and why it failed, then GREEN.
- Use systematic debugging for unexpected failures.
- Run focused tests, full `npm test`, `npm run typecheck`, `npm run build` (126 pages), fresh Playwright static-export QA, console/page errors, overflow, and screenshot inspection where changed.
- Keep scope focused; no dependencies or external services.
- Preserve `.playwright-cli/`, `test-results/`, workflow scratch, raw data, images, and audit evidence.
- Commit all final-review fixes in one local commit or a small coherent sequence. Do not push.
- Append full evidence to `.superpowers/sdd/final-review-fixes-report.md` and return concise status/commits/tests/build/browser/concerns/path.
