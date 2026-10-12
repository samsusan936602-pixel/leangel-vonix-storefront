# Task 3 Report: Verified Variant Selection Experience

## Status

Implemented verified complete-variant selection on product detail pages. Option metadata is derived only from canonical `selectedOptions`; unavailable verified variants remain visible and disabled; selected price and cart identity derive from the selected canonical variant; a single Default variant has no selector.

Commit: `b2c0cc3 feat: add verified product variant selection`

## TDD evidence

### RED

Command:

```powershell
npm test -- src/components/product-presentation.test.tsx src/store/cart-store.test.ts src/lib/catalog-public.test.ts
```

Result: exit 1. 2 expected failures, 19 passes. `getVerifiedOptionGroups` was missing and the product detail rendered only purchasable variants under an `Option` group, so the `Options` group and disabled `Small / Clay` choice were absent.

### GREEN

Command:

```powershell
npm test -- src/components/product-presentation.test.tsx src/store/cart-store.test.ts src/lib/catalog-public.test.ts
```

Result: exit 0. 3 test files passed; 21 tests passed.

## Verification

Commands and results:

```powershell
npm run typecheck
```

Exit 0 (`tsc --noEmit`).

```powershell
git diff --check
```

Exit 0. Git emitted only the repository's LF-to-CRLF conversion warnings.

```powershell
npm test
```

Exit 0. 13 test files passed; 115 tests passed.

## Files changed

- `src/lib/catalog-public.ts`
- `src/lib/catalog-public.test.ts`
- `src/components/product-detail.tsx`
- `src/components/product-presentation.test.tsx`
- `src/store/cart-store.test.ts`
- `src/app/globals.css`

`src/store/cart-store.ts` required no production change: it already resolves the requested ID against `product.variants` and builds cart lines from that canonical entry. `src/components/product-card.tsx` required no change because Task 3 is scoped to the product-page selector and its existing resolved-variant behavior remains canonical.

## Self-review

- Complete variant buttons are used, so the UI cannot synthesize nonexistent Size/Color combinations.
- Unavailable and invalid variants are visible but disabled; they cannot update selection or enter the cart.
- Component state stores only the variant ID.
- Price, availability, button state, and cart input all derive from the matching product variant.
- Option group names and values preserve source ordering and are deduplicated from `selectedOptions` only.
- Focus styling and 44px minimum targets are included.
- Untracked `.playwright-cli/` and `test-results/` evidence folders were preserved and excluded from the commit.

## Concerns

None.

## Review fix follow-up

Commit: `e3fae82 fix: identify canonical product variants`

### Findings addressed

- Complete-variant buttons now use the ordered values from each canonical variant's `selectedOptions` as their authoritative accessible label. `title` is used only when no selected option values exist, with canonical SKU as the final non-invented fallback.
- The selected canonical SKU is rendered as English, accessible product context and updates with the selected variant ID.
- The selection-to-cart component test now asserts the entire exposed canonical `CartLine`: variant ID, product handle/title, canonical variant title, price, currency, image, and quantity. `CartLine` does not expose SKU, so SKU canonicality is asserted on the product page before and after selection.

### Review-fix RED

Command:

```powershell
npm test -- src/components/product-presentation.test.tsx src/store/cart-store.test.ts src/lib/catalog-public.test.ts
```

First result: exit 1; 1 failed and 20 passed. All duplicate-title variant buttons were named `Default`, so `Small / Clay` was not identifiable.

After separating SKU coverage into an independent regression test, the same command exited 1 with 2 failed and 20 passed. The duplicate-title combination remained unidentified and the selected `SMALL-SKU` context was absent.

### Review-fix GREEN and verification

Focused command:

```powershell
npm test -- src/components/product-presentation.test.tsx src/store/cart-store.test.ts src/lib/catalog-public.test.ts
```

Result: exit 0; 3 test files passed, 22 tests passed.

Full suite:

```powershell
npm test
```

Result: exit 0; 13 test files passed, 116 tests passed.

Additional verification:

```powershell
npm run typecheck
git diff --check
```

Both exited 0. Diff-check emitted only the repository's LF-to-CRLF conversion warnings.

### Review-fix files

- `src/lib/catalog-public.ts`
- `src/components/product-detail.tsx`
- `src/components/product-presentation.test.tsx`
- `src/app/globals.css`

### Review-fix self-review

- Labels are based on catalog values and never synthesize or infer options.
- Duplicate, generic, and empty titles cannot obscure a verified selectedOptions combination.
- Unavailable complete variants remain visible and disabled.
- SKU, price, availability, and cart submission all resolve from the same selected canonical variant ID.
- No cart schema, raw evidence, product-card behavior, footer, or policy scope was changed.
- Untracked evidence folders remain preserved and excluded from the commit.

Review-fix concerns: none.
