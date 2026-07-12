# Task 4 Report: Currency-Safe Cart State and Persistence

## Status

Implemented the approved Task 4 boundary only.

## Changes

- Added `CartLine.currencyCode` and currency-safe pure cart operations.
- Added explicit add results, restored-line validation, cart currency discovery, and mixed-currency subtotal rejection.
- Updated the persisted Zustand store to version 2 with validated migration, non-persisted UI state, purchasability checks, boolean add results, message handling, and line removal.
- Updated the cart page to use a single `Intl.NumberFormat`, accessible quantity labels, and explicit removal.

## TDD Evidence

RED command: `npm test -- src/lib/cart.test.ts`

- Exit code: 1
- Result: 4 intended failures, 1 pass.
- Intended failures confirmed the old array return shape, acceptance of mixed currencies, missing `validateCartLines`, and mixed-currency subtotal calculation.

GREEN command: `npm test -- src/lib/cart.test.ts src/lib/catalog-public.test.ts`

- Exit code: 0
- Result: 2 files passed, 9 tests passed.

## Verification

- `npm run typecheck`: exit 0.
- `npm test`: exit 0; 6 files passed, 46 tests passed.
- `git diff --check`: exit 0 (Git emitted only the repository's LF-to-CRLF working-copy warnings).

## Boundary and Concerns

- No Task 5 drawer focus or cart error UI work was started.
- No dependency or external-service changes were made.
- `.playwright-cli/` and `test-results/` remain untracked and are excluded from the task commit.

## Review Fix: Hydration and Migration Safety

The original report overstated "validated migration": the first implementation validated current-version state in `merge`, but did not supply Zustand's explicit `migrate` callback and allowed individually valid mixed-currency lines to survive hydration.

The review fix adds both safeguards:

- `validateCartLines` deterministically retains only valid lines matching the first valid line's currency.
- Zustand uses an explicit `migrate` callback that drops pre-v2 persisted lines because their currency cannot be safely recovered.
- The store's actual `merge` helper validates hydrated lines before installing them.

Review RED command: `npm test -- src/lib/cart.test.ts src/store/cart-store.test.ts`

- Exit code: 1.
- Result: 3 intended failures proving mixed currencies survived validation and the explicit merge/migrate helpers were absent.

Review GREEN command: `npm test -- src/lib/cart.test.ts src/store/cart-store.test.ts`

- Exit code: 0.
- Result: 2 files passed, 8 tests passed.
- `npm run typecheck`: exit 0.
