# Task 1 Report: Centralized Merchant Configuration and Brand Migration

## Status

DONE_WITH_CONCERNS

## Implementation

- Added the typed `MerchantConfig` contract and the exact verified `merchant` facts.
- Added `formatMerchantAddress()` and `merchantPhoneHref()` helpers.
- Migrated root metadata, header wordmark/home accessible label, footer identity/legal name/copyright, checkout wordmark, and confirmation context to the centralized configuration.
- Did not expose unset support email or support hours and did not add structured data or later-task policy/footer expansions.

## Files

- Created `src/config/merchant.ts`
- Created `src/config/merchant.test.ts`
- Modified `src/app/layout.tsx`
- Modified `src/components/header.tsx`
- Modified `src/components/footer.tsx`
- Modified `src/components/checkout-form.tsx`
- Modified `src/lib/visitor-copy.test.ts`

## TDD RED Evidence

Command:

`npm test -- src/config/merchant.test.ts src/lib/visitor-copy.test.ts`

After translating the supplied JSX fragment to `React.createElement` because the existing test file has a `.ts` extension, the focused RED run exited 1:

- `src/config/merchant.test.ts` failed to resolve missing `./merchant`.
- The new rendered-brand test failed because Header/Footer rendered `Quiet Nature Studio` and did not contain `LEANGEL VONIX`.
- Existing visitor-copy tests: 15 passed; new brand test: 1 failed.

The initial attempt also confirmed the missing module, but the visitor test could not collect due to JSX in a `.ts` file. No production code existed at either RED run.

## GREEN and Verification Evidence

Focused command:

`npm test -- src/config/merchant.test.ts src/lib/visitor-copy.test.ts src/components/checkout-form.test.tsx`

Final result: exit 0; 3 test files passed; 23 tests passed.

The first focused GREEN attempt had 22/23 pass: the existing checkout adapter-failure test rendered its alert but observed focus before the component's `requestAnimationFrame` callback. Repeating the exact command passed 23/23 without code changes.

Full suite command (run once):

`npm test`

Result: exit 0; 12 test files passed; 96 tests passed.

Typecheck command:

`npm run typecheck`

Result: exit 0; `tsc --noEmit` produced no errors.

Additional review command:

`git diff --check`

Result: exit 0; no whitespace errors (Git emitted only line-ending conversion warnings while displaying diffs).

## Self-review

- Compared the merchant interface and values line-by-line against the brief; all literals and union/tuple types match.
- Confirmed internal identity/banking fields are absent through the required test.
- Confirmed imports consume centralized configuration on every task-scoped brand surface.
- Confirmed `merchant.legalName` is used only in the footer company/legal identity area.
- Confirmed no email, support-hours, structured-data, policy, variant, or expanded-footer work was introduced.
- Confirmed staging scope excludes `.playwright-cli/` and `test-results/`.

## Concerns

- The checkout focus test showed one timing-only failure on the first focused GREEN run and passed unchanged on immediate rerun and in the full suite.
- Several directly accessible non-global pages still contain old-brand copy, but they are outside the exact Task 1 file list and the brief explicitly limits this task to current global surfaces; they were intentionally left for later planned work.

---

## Reviewer Fixes

### Status

DONE

The reviewer requested completion of the old public-brand migration across all directly accessible visitor-facing source surfaces and meaningful regression coverage for exported Next.js metadata.

### Files changed

- Modified `src/app/about/page.tsx`
- Modified `src/app/account/page.tsx`
- Modified `src/app/contact/page.tsx`
- Modified `src/app/faq/page.tsx`
- Modified `src/app/forgot-password/page.tsx`
- Modified `src/app/policies/[policy]/page.tsx`
- Modified `src/app/privacy-choices/page.tsx`
- Modified `src/components/auth-form.tsx`
- Modified `src/lib/visitor-copy.test.ts`

### TDD RED evidence

The test first added direct assertions against `metadata.title.default` and `metadata.title.template`, expanded directly accessible page coverage to About, and asserted that every covered visitor surface and policy omits the old brand.

Command:

`npm test -- src/lib/visitor-copy.test.ts`

The initial run exited 1 during collection because importing the Next.js layout directly requires a test-only `next/font/google` stub. After adding only that stub, the behavior-focused RED run exited 1 with 8 failed and 9 passed tests. Failures correctly identified rendered old-brand copy on account, password reset, privacy choices, contact, registration/auth, FAQ, About, and Terms. The exact metadata export assertion already passed.

### Implementation and GREEN evidence

Replaced every remaining rendered `Quiet Nature` / `Quiet Nature Studio` brand reference with centralized `merchant.brandName`. No surrounding policy meaning, variant behavior, or unrelated validation was changed.

Focused command:

`npm test -- src/lib/visitor-copy.test.ts src/config/merchant.test.ts`

Result: exit 0; 2 test files passed; 19 tests passed.

Full suite command (run once for this multi-surface fix):

`npm test`

Result: exit 0; 12 test files passed; 97 tests passed.

Typecheck command:

`npm run typecheck`

Result: exit 0; `tsc --noEmit` produced no errors.

Diff/source hygiene commands:

- `git diff --check` — exit 0; no whitespace errors (line-ending conversion warnings only).
- `rg -n -i "Quiet Nature" src --glob '!**/*.test.*'` — no matches; no old-brand occurrence remains in non-test source.

### Self-review

- Verified each production replacement consumes `merchant.brandName`; the new brand literal was not scattered through source.
- Verified exported metadata title coverage asserts the complete `{ default, template }` object rather than ambient `document.title`.
- Verified directly accessible rendered coverage includes account, password reset, privacy choices, contact, registration/auth, FAQ, accessibility, cart, About, and all four policy routes.
- Verified the change does not introduce the broader mojibake validator or policy/variant/footer expansions.
- Verified `.playwright-cli/` and `test-results/` remain untracked and excluded from staging.

### Concerns

None. This reviewer fix supersedes the earlier concern about intentionally retained old-brand copy; that copy has now been migrated as explicitly requested.
