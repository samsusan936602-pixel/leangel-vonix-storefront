# Task 1 + Task 3 Implementation Report

## Status

Implemented and committed the visitor-safe catalog boundary, centralized purchasability policy, and honest product card/detail presentation. The commit also contains narrow compatibility propagation for existing optional-fact consumers so this sequential task leaves the repository compiling and fully green.

## TDD evidence

### RED: public catalog projection

Command:

```powershell
npm test -- src/lib/catalog-public.test.ts
```

Result: exit 1. Vitest failed to resolve `./catalog-public` from `src/lib/catalog-public.test.ts`, confirming the production projection module did not exist.

### RED: visitor-safe presentation

Command:

```powershell
npm test -- src/components/product-presentation.test.tsx
```

Result: exit 1; 3 failed, 2 passed. Failures showed:

- provenance and permission text plus the original-product link were rendered;
- Quick add remained available for an unavailable product;
- omitted `materials`/`includes` caused an undefined `.length` crash.

### GREEN: combined Task 1 + Task 3 focus

Command:

```powershell
npm test -- src/lib/catalog-public.test.ts src/lib/catalog.test.ts src/components/product-presentation.test.tsx
```

Result: exit 0; 3 files passed, 9 tests passed.

### RED: optional-fact compatibility regression

The first full `npm test` after the visitor projection produced 15 failures in the pre-existing filter/grid suite because `product.materials.map(...)` assumed a visitor fact was always present. An explicit regression, `handles products with omitted optional visitor facts`, was then added and run:

```powershell
npm test -- src/lib/catalog-filters.test.ts
```

Result before compatibility code: exit 1; the new test failed with `Cannot read properties of undefined (reading 'map')` at `src/lib/catalog-filters.ts:120`.

### GREEN: optional-fact compatibility

The same focused command then passed: 1 file passed, 13 tests passed. Compatibility changes only default absent materials to an empty list, prevent absent skill/time facts from matching active filters, and default absent search materials to an empty list. No dynamic facet, currency, or load-more behavior was added.

## Final verification

Fresh chained verification before commit:

```powershell
npm test
npm run typecheck
git diff --check
```

Results:

- Full Vitest suite: exit 0; 6 files passed, 29 tests passed.
- TypeScript: exit 0; no diagnostics.
- Diff check: exit 0; no whitespace errors (Git emitted only expected LF-to-CRLF working-copy warnings).

## Files changed

- `src/lib/catalog-public.ts` — safe projection, purchasability, currencies, and derived facets.
- `src/lib/catalog-public.test.ts` — projection/policy/facet tests.
- `src/lib/types.ts` — split `CatalogProduct` from visitor-safe `Product` and added availability.
- `src/lib/catalog.ts` — private raw boundary with testing-only raw export and public projection.
- `src/lib/catalog.test.ts` — moved provenance checks to the internal testing export.
- `src/components/product-card.tsx` — removed ratings/Wishlist and gated Quick add through shared policy.
- `src/components/product-detail.tsx` — removed provenance, ratings, and Wishlist; shared policy and defensive facts.
- `src/components/product-presentation.test.tsx` — visitor-surface invariants.
- `src/lib/catalog-filters.ts` — narrow optional-fact compatibility propagation.
- `src/lib/catalog-filters.test.ts` — regression for omitted optional visitor facts.
- `src/app/search/page.tsx` — narrow optional-material compatibility and equivalent formatting cleanup.

`src/components/shop-grid.tsx` required no direct edit after `SkillFilter` was narrowed to a non-nullable visitor skill; type propagation resolved its diagnostic.

## Commit

`246adf9 feat: enforce visitor-safe catalog boundary`

## Self-review

- Public products contain no source, license, fetched timestamp, source image URL, ratings, or review counts.
- `canAddToCart` requires public availability plus a complete, available first variant with finite non-negative price and a three-letter uppercase currency.
- Product card and detail use the same policy; unavailable cards have no Quick add and details expose a disabled Unavailable button.
- Empty optional facts render no headings or empty metadata.
- Raw records remain reachable only through the catalog module's internal testing export; visitor consumers use the projected catalog.
- `.playwright-cli/` and `test-results/` were preserved and not staged.

## Concerns

- The compatibility edits in filter/search files extend beyond the plan's original file list, but were explicitly authorized to ensure this sequential boundary commit compiles and does not crash existing consumers. They intentionally stop short of Task 2 behavior.
- `catalogDataForTesting` is exported from the catalog module for internal tests as required; production visitor imports must continue using `catalog`.

## Reviewer follow-up: hardened projection and malformed variants

Reviewer findings were addressed in follow-up commit:

`59ce343 fix: harden public product rendering`

### Follow-up RED

New regression cases were added before production changes and run with:

```powershell
npm test -- src/lib/catalog-public.test.ts src/components/product-presentation.test.tsx
```

Result: exit 1; 3 failed, 6 passed. The failures proved:

- an injected `internalNote` field leaked through the denylist/spread projection;
- a product with no variants threw while reading `.price` in `ProductCard`;
- an invalid currency threw a `RangeError` from `Intl.NumberFormat`.

### Follow-up GREEN

The same focused command passed after the fix: 2 files passed, 9 tests passed. `toPublicProduct` now constructs every visitor-safe field explicitly. Product cards and details call `canAddToCart` before dereferencing or formatting the first variant and render an honest `Unavailable` state for empty variants, invalid currency codes, or invalid prices.

The original search placeholder copy (`Try “embroidery” or “beginner”`) was restored while preserving the optional-material guard.

### Follow-up final verification

Fresh chained verification before the follow-up commit:

```powershell
npm test
npm run typecheck
git diff --check
```

Results:

- Full Vitest suite: exit 0; 6 files passed, 32 tests passed.
- TypeScript: exit 0; no diagnostics.
- Diff check: exit 0; no whitespace errors (only expected LF-to-CRLF working-copy warnings).

### Follow-up self-review

- Future top-level catalog fields are excluded by default unless deliberately added to the public allowlist.
- Neither product surface reads `variant.price`, variant option fields, nor invokes currency formatting until the shared purchasability policy has validated the product.
- The new component coverage separately exercises empty variants and malformed currency/price data.
- `.playwright-cli/` and `test-results/` remain untracked and unstaged.
