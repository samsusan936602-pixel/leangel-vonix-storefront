# Task 5 Report: Review-Ready Policy, FAQ, and Accessibility Content

## Status

Complete on `codex/adult-craft-store` in commit `1bf6f6fa75a5676c26866f39746124a96d8c3d98` (`feat: add review-ready customer policies`).

## Implemented scope

- Added typed `PolicyKey`, `PolicySection`, `PolicyPageContent`, `policyContent`, and `faqContent` in `src/content/policies.ts`.
- Derived merchant identity, address, phone, service country, effective date, return window, and return-shipping responsibilities from `src/config/merchant.ts`.
- Replaced placeholder Privacy, Terms, Shipping, and Returns pages with semantic policy articles, effective dates, sections, and configured contact blocks.
- Expanded FAQ coverage for adult audience, U.S. service, variants, currency, browser-local cart persistence, return timing and responsibility, contact, and accessibility reporting.
- Updated Accessibility with factual feedback instructions and an express statement that it is not a conformance certification.
- Added readable line length, visible focus treatment, touch-friendly links/summaries, contact-block styling, and mobile-compatible spacing.

## TDD evidence

- RED: `npm test -- src/content/policies.test.ts src/lib/visitor-copy.test.ts`
  - Exit 1; `src/content/policies.test.ts` could not resolve the missing content module and six rendered-route assertions failed for incomplete headings/contact content. This was the expected failure caused by the missing feature.
- Intermediate GREEN attempt: same command
  - Exit 1; 29 passed and 2 failed. Failures identified legacy forbidden wording (`processing time`) and a duplicate phone-link query on Accessibility.
- GREEN: same command after the minimal corrections
  - Exit 0; 2 files passed, 31 tests passed.

## Final verification evidence

- Full suite: `npm test`
  - Exit 0; 14 test files passed, 129 tests passed.
- Typecheck: `npm run typecheck`
  - Exit 0; `tsc --noEmit` reported no errors.
- Diff check: `git diff --check`
  - Exit 0; no whitespace errors. Git emitted only expected LF-to-CRLF working-copy notices.
- Unsupported-copy scan with `rg`
  - Exit 1/no matches for unset contact fields, free/guaranteed shipping, instant refunds, unconnected providers, 30-day returns, and processing-time claims in the Task 5 public surfaces.
- Self-review
  - Confirmed no email or hours are rendered; no acceptance checkbox/form was added; all phone links use the centralized helper; the four policy routes are generated only from the typed keys; and unrelated untracked `.playwright-cli/` and `test-results/` evidence folders were preserved and excluded from the commit.

## Legal and operational caveats

- Public text is store policy and plain-English operational information, not legal advice or a claim of legal/platform approval.
- Colorado privacy-rights language is expressly conditional on applicable law and does not promise rights or processes beyond the configured phone/mailing channels.
- The current frontend does not accept orders, collect payment data, or process payments. Shipping and refund content does not claim that it does.
- No carrier, fulfillment, inspection, bank-posting, refund-completion, or guaranteed delivery timing is promised.
- Policy language should be reviewed again if checkout, payments, accounts, analytics, advertising, email, forms, or other external services are connected.

## Review-finding correction — July 13, 2026

Commit: `13926a50f8ef60ebe3c3c78f2acf7897244d0a19` (`fix: align policies with local checkout behavior`).

### Files

- `src/content/policies.ts`
- `src/content/policies.test.ts`

### Corrections

- Replaced the inaccurate statement that no checkout form exists with the actual frontend behavior: the form accepts email and delivery-address values into browser component state for the current page session.
- Documented that submission creates only a local browser-session confirmation, stores confirmation metadata in `sessionStorage` for the browser tab, and does not include the entered email or delivery address in that metadata.
- Explicitly documented that entered values are not transmitted to a server and that checkout creates no external order, payment, email, or fulfillment action.
- Removed `reasonable` from the centralized merchant-error shipping sentence. Returns and FAQ now both render the exact responsibility: `LEANGEL VONIX INC will cover return shipping for a verified damaged, defective, or incorrect item.`

### TDD evidence

- RED: `npm test -- src/content/policies.test.ts src/lib/visitor-copy.test.ts src/components/checkout-form.test.tsx`
  - Exit 1. The two new policy assertions failed for the intended reasons: checkout behavior was absent/inaccurate and merchant-error shipping still contained `reasonable`.
  - The same combined run also observed one unrelated timing-sensitive focus failure in the existing checkout adapter-failure test; that test passed in the final full suite without production checkout changes.
- GREEN: `npm test -- src/content/policies.test.ts src/lib/visitor-copy.test.ts`
  - Exit 0; 2 files passed, 32 tests passed.

### Final verification evidence

- Full suite: `npm test`
  - Exit 0; 14 test files passed, 130 tests passed, including all 5 checkout-form tests.
- Typecheck: `npm run typecheck`
  - Exit 0; `tsc --noEmit` reported no errors.
- Diff check: `git diff --check`
  - Exit 0; no whitespace errors; only expected LF-to-CRLF working-copy notices.
- Boundary scan: `rg -n "reasonable return shipping|does not provide.*checkout|does not collect payment information" src/content/policies.ts src/content/policies.test.ts`
  - Production copy returned no matches. Matches were limited to the negative regression assertions in the test file.

### Self-review and caveats

- Compared the privacy text directly with `src/components/checkout-form.tsx`, `src/lib/checkout.ts`, and the local commerce adapter behavior already covered by `src/components/checkout-form.test.tsx`.
- The copy distinguishes transient entered fields from the limited confirmation metadata stored in `sessionStorage`; it does not claim server collection, durable field storage, payment processing, external order creation, email, or fulfillment.
- No privacy mechanism, statutory guarantee, carrier timing, or refund timing was added.
- Unrelated `.playwright-cli/` and `test-results/` evidence folders remain untouched.

## Currency-neutral shipping correction — July 13, 2026

Commit: `d1150306a23262061cdc4c66d1781fa4c483adf1` (`fix: make shipping estimates currency neutral`).

### Files

- `src/content/policies.ts`
- `src/content/policies.test.ts`

### Correction and contract

- Replaced dollar-prefixed Shipping wording with: `7.95 in the selected cart currency` below a `75 threshold in that same currency`, and `Free` at or above that threshold.
- Preserved the browser-local estimate framing and all carrier-quote, shipment-booking, fulfillment-commitment, external-order, fulfillment-schedule, and delivery-date limitations.
- Extended the cross-surface contract with an actual AUD `CartLine`. `createCheckoutQuote` returns `{ currencyCode: "AUD", shipping: 7.95 }`, and the test requires public wording to contain no `$`, `USD`, or `U.S. dollars` implication.

### TDD evidence

- RED: `npm test -- src/content/policies.test.ts src/lib/checkout.test.ts`
  - Exit 1; checkout-domain tests passed, while the AUD policy contract failed because Shipping still contained `$7.95` and `$75`.
- GREEN: `npm test -- src/content/policies.test.ts src/lib/checkout.test.ts src/components/checkout-form.test.tsx`
  - Exit 0; 3 files passed, 14 tests passed.

### Final verification evidence

- Full suite: `npm test`
  - Exit 0; 14 test files passed, 131 tests passed.
- Typecheck: `npm run typecheck`
  - Exit 0; `tsc --noEmit` reported no errors.
- Diff check: `git diff --check`
  - Exit 0; no whitespace errors; only expected LF-to-CRLF working-copy notices.
- Currency-boundary scan: `rg -n "\\$7\\.95|\\$75|USD|U\\.S\\. dollars|selected cart currency|same currency" src/content/policies.ts src/content/policies.test.ts`
  - Production content matched only the selected/same-currency wording. USD/dollar tokens occur only in the negative test assertion.

### Self-review and caveats

- No checkout implementation or currency behavior changed.
- The test derives the quote through the real totals API with AUD and retains the previously derived free threshold; it does not add a USD fallback or policy-only constant.
- Privacy, return responsibility, and all shipping disclaimers remain intact.
- Unrelated `.playwright-cli/` and `test-results/` evidence folders remain untouched.

## Shipping and cross-surface contract correction — July 13, 2026

Commit: `9cab25b90b4ee6ee74275734eedb883b03485fb1` (`fix: align shipping policy with checkout estimates`).

### Files

- `src/content/policies.ts`
- `src/content/policies.test.ts`
- `src/components/checkout-form.tsx`

### Corrections

- Shipping now states the current on-page behavior: checkout calculates a browser-local Ground shipping estimate of `$7.95` below the actual `$75` subtotal threshold and displays `Free` at or above that threshold.
- The same paragraph expressly says the estimate is not a carrier quote, shipment booking, fulfillment commitment, or externally created order and supplies no delivery timing.
- Added a cross-surface contract test that imports and executes `CheckoutFields`, `validateCheckout`, `parseCheckoutConfirmation`, and `createCheckoutQuote`. It derives both the paid estimate and first free subtotal from checkout behavior rather than copying them into the test.
- Preserved the corrected privacy boundary and exact merchant-covered return sentence.
- Replaced requestAnimationFrame-based checkout error focusing with an effect keyed to the rendered error state after the existing checkout focus test repeatedly exposed the race during required verification.

### TDD evidence

- RED: `npm test -- src/content/policies.test.ts src/lib/checkout.test.ts src/components/checkout-form.test.tsx`
  - Exit 1. The new cross-surface policy contract failed because Shipping omitted the `$7.95` estimate and threshold behavior. The existing checkout adapter-failure focus test also exposed its requestAnimationFrame race.
- Initial policy GREEN with UI race still present: same command after policy copy change
  - Policy contract and checkout-domain tests passed; existing checkout focus test failed.
- Focused GREEN after the minimal focus correction: same command
  - Exit 0; 3 files passed, 14 tests passed.
- Isolated policy/checkout-domain confirmation: `npm test -- src/content/policies.test.ts src/lib/checkout.test.ts`
  - Exit 0; 2 files passed, 9 tests passed.

### Final verification evidence

- First full-suite attempt: `npm test`
  - Exit 1; the policy and checkout-domain contract passed, but the existing checkout error-alert focus assertion reproduced the same race.
- Full suite after focus correction: `npm test`
  - Exit 0; 14 test files passed, 131 tests passed.
- Typecheck: `npm run typecheck`
  - Exit 0; `tsc --noEmit` reported no errors.
- Diff check: `git diff --check`
  - Exit 0; no whitespace errors; only expected LF-to-CRLF working-copy notices.
- Boundary scan: `rg -n "reasonable return shipping|does not provide.*checkout|carrier quote|shipment booking|fulfillment commitment|externally created order|Ground shipping estimate" src/content/policies.ts src/content/policies.test.ts`
  - Confirmed the prohibited return/privacy phrases occur only in negative test assertions, while Shipping contains all required limitations.

### Self-review and caveats

- The contract test exercises real checkout validation, quote calculation, and confirmation parsing; no production constant was exported or duplicated solely for policy testing.
- Shipping copy describes only the browser-local estimate currently visible in checkout. It makes no carrier, booking, fulfillment, external-order, delivery, payment, email, or server-transmission claim.
- Privacy still distinguishes component-state fields from sessionStorage confirmation metadata, and Returns/FAQ still state that `LEANGEL VONIX INC will cover return shipping for a verified damaged, defective, or incorrect item.`
- The checkout focus change affects only when the already-rendered error alert receives focus and is covered by the pre-existing failing test.
- Unrelated `.playwright-cli/` and `test-results/` evidence folders remain untouched.
