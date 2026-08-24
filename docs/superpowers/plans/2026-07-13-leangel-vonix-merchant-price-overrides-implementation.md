# LEANGEL VONIX Merchant Price Overrides Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply the merchant-approved `$9.90 USD` price to all 15 sourced zero-amount variants while retaining their existing canonical SKU, variant identity, availability, and raw sourcing evidence.

**Architecture:** Keep `src/data/real-catalog.json` untouched. Store the approved price decisions in a typed configuration list, validate and apply them through a pure catalog-projection helper, then expose only the resulting effective variants through the existing `catalog` export so cards, details, cart, checkout, and confirmation share one canonical value.

**Tech Stack:** Next.js 15, React 19, TypeScript, Vitest, Testing Library, Playwright, static export.

**Authorization note:** The user prohibited commits, staging, merge, reset, clean, push, pull requests, and deployment. Commit steps are therefore replaced with read-only Git checkpoints.

---

## File Structure

- Create `src/config/catalog-overrides.ts`: merchant-approved variant ID, expected existing SKU, and effective price records.
- Create `src/lib/catalog-overrides.ts`: pure validation and immutable application of price overrides.
- Create `src/lib/catalog-overrides.test.ts`: TDD coverage for scope, identity preservation, malformed configuration, and source immutability.
- Modify `src/lib/catalog.ts`: apply validated overrides before the public projection.
- Modify `src/lib/catalog.test.ts`: verify the effective production catalog has exactly 15 `$9.90 USD` variants with unchanged identity and availability.
- Modify `qa/production-storefront.spec.js`: replace production `Free` expectations with `$9.90`, verify unavailable purchase blocking, and verify an affected available variant reaches the canonical cart at `$9.90`.
- Modify `design-qa.md`: record source/implementation captures, comparison history, and final result.
- Refresh relevant files under `qa/screenshots/`: production Shop, available product, unavailable product, cart, and mobile evidence.

### Task 1: Define and validate the merchant-approved overrides

**Files:**
- Create: `src/config/catalog-overrides.ts`
- Create: `src/lib/catalog-overrides.ts`
- Test: `src/lib/catalog-overrides.test.ts`

- [ ] **Step 1: Write the failing scope and immutability tests**

Create `src/lib/catalog-overrides.test.ts` with:

```ts
import { describe, expect, it } from "vitest";
import { merchantCatalogPriceOverrides } from "@/config/catalog-overrides";
import { rawCatalogFixtures } from "@/test/catalog-fixtures";
import { applyCatalogPriceOverrides } from "./catalog-overrides";

describe("merchant catalog price overrides", () => {
  it("applies 9.90 USD to exactly the 15 approved zero-amount variants", () => {
    const before = structuredClone(rawCatalogFixtures);
    const effective = applyCatalogPriceOverrides(rawCatalogFixtures, merchantCatalogPriceOverrides);
    const affected = effective.flatMap((product) => product.variants)
      .filter((variant) => merchantCatalogPriceOverrides.some((item) => item.variantId === variant.id));

    expect(affected).toHaveLength(15);
    expect(affected.every((variant) => variant.price.amount === 9.9 && variant.price.currencyCode === "USD")).toBe(true);
    expect(rawCatalogFixtures).toEqual(before);
  });

  it("preserves approved identity, availability, options, and every non-target price", () => {
    const effective = applyCatalogPriceOverrides(rawCatalogFixtures, merchantCatalogPriceOverrides);
    const sourceById = new Map(rawCatalogFixtures.flatMap((product) => product.variants).map((variant) => [variant.id, variant]));
    for (const variant of effective.flatMap((product) => product.variants)) {
      const source = sourceById.get(variant.id)!;
      expect(variant.sku).toBe(source.sku);
      expect(variant.availableForSale).toBe(source.availableForSale);
      expect(variant.selectedOptions).toEqual(source.selectedOptions);
      if (!merchantCatalogPriceOverrides.some((item) => item.variantId === variant.id)) {
        expect(variant.price).toEqual(source.price);
      }
    }
  });
});
```

- [ ] **Step 2: Run the new test to verify RED**

Run:

```powershell
npm test -- --run src/lib/catalog-overrides.test.ts
```

Expected: FAIL because the configuration and application modules do not exist.

- [ ] **Step 3: Add the explicit approved configuration**

Create `src/config/catalog-overrides.ts`:

```ts
export interface CatalogPriceOverride {
  variantId: string;
  expectedSku: string;
  price: { amount: number; currencyCode: "USD" };
}

const price = { amount: 9.9, currencyCode: "USD" } as const;

export const merchantCatalogPriceOverrides = [
  { variantId: "variant-PAT0932", expectedSku: "PAT0932", price },
  { variantId: "variant-PAT0974", expectedSku: "PAT0974", price },
  { variantId: "variant-PAT1188", expectedSku: "PAT1188", price },
  { variantId: "variant-PAT1191", expectedSku: "PAT1191", price },
  { variantId: "variant-PAT1872S", expectedSku: "PAT1872S", price },
  { variantId: "variant-PAT1873S", expectedSku: "PAT1873S", price },
  { variantId: "variant-PAT1874S", expectedSku: "PAT1874S", price },
  { variantId: "variant-PAT1875S", expectedSku: "PAT1875S", price },
  { variantId: "variant-PAT1876S", expectedSku: "PAT1876S", price },
  { variantId: "variant-PAT1877S", expectedSku: "PAT1877S", price },
  { variantId: "variant-PAT2067", expectedSku: "PAT2067", price },
  { variantId: "variant-PAT2068", expectedSku: "PAT2068", price },
  { variantId: "variant-PAT2069", expectedSku: "PAT2069", price },
  { variantId: "variant-PAT2087", expectedSku: "PAT2087", price },
  { variantId: "variant-PAT2088", expectedSku: "PAT2088", price },
] as const satisfies readonly CatalogPriceOverride[];
```

- [ ] **Step 4: Add failing configuration-guard tests**

Extend `src/lib/catalog-overrides.test.ts`:

```ts
it("rejects duplicate, unknown, mismatched-SKU, and invalid-price overrides", () => {
  const base = merchantCatalogPriceOverrides.map((item) => ({ ...item, price: { ...item.price } }));
  expect(() => applyCatalogPriceOverrides(rawCatalogFixtures, base.map((item, index) => index === 1 ? { ...item, variantId: base[0].variantId } : item))).toThrow(/duplicate/i);
  expect(() => applyCatalogPriceOverrides(rawCatalogFixtures, base.map((item, index) => index === 0 ? { ...item, variantId: "variant-UNKNOWN" } : item))).toThrow(/unknown/i);
  expect(() => applyCatalogPriceOverrides(rawCatalogFixtures, base.map((item, index) => index === 0 ? { ...item, expectedSku: "WRONG" } : item))).toThrow(/SKU/i);
  expect(() => applyCatalogPriceOverrides(rawCatalogFixtures, base.map((item, index) => index === 0 ? { ...item, price: { amount: -1, currencyCode: "USD" as const } } : item))).toThrow(/price/i);
});
```

- [ ] **Step 5: Implement immutable validation and application**

Create `src/lib/catalog-overrides.ts`:

```ts
import type { CatalogPriceOverride } from "@/config/catalog-overrides";
import type { CatalogProduct, ProductVariant } from "./types";

const APPROVED_OVERRIDE_COUNT = 15;

export function applyCatalogPriceOverrides(
  products: readonly CatalogProduct[],
  overrides: readonly CatalogPriceOverride[],
): CatalogProduct[] {
  if (overrides.length !== APPROVED_OVERRIDE_COUNT) {
    throw new Error(`Expected ${APPROVED_OVERRIDE_COUNT} catalog price overrides.`);
  }

  const byId = new Map<string, CatalogPriceOverride>();
  for (const override of overrides) {
    if (byId.has(override.variantId)) throw new Error(`Duplicate override: ${override.variantId}`);
    if (!Number.isFinite(override.price.amount) || override.price.amount < 0 || override.price.currencyCode !== "USD") {
      throw new Error(`Invalid override price: ${override.variantId}`);
    }
    byId.set(override.variantId, override);
  }

  const sourceById = new Map<string, ProductVariant>();
  const sourceCounts = new Map<string, number>();
  for (const variant of products.flatMap((product) => product.variants)) {
    sourceById.set(variant.id, variant);
    sourceCounts.set(variant.id, (sourceCounts.get(variant.id) ?? 0) + 1);
  }

  for (const override of overrides) {
    const source = sourceById.get(override.variantId);
    if (!source) throw new Error(`Unknown override variant: ${override.variantId}`);
    if (sourceCounts.get(override.variantId) !== 1) throw new Error(`Non-unique source variant: ${override.variantId}`);
    if (source.sku !== override.expectedSku) throw new Error(`SKU mismatch: ${override.variantId}`);
    if (source.price.amount !== 0 || source.price.currencyCode !== "USD") {
      throw new Error(`Source price is no longer zero USD: ${override.variantId}`);
    }
  }

  return products.map((product) => ({
    ...product,
    variants: product.variants.map((variant) => {
      const override = byId.get(variant.id);
      return override ? { ...variant, price: { ...override.price } } : variant;
    }),
  }));
}
```

- [ ] **Step 6: Run focused tests to verify GREEN**

Run:

```powershell
npm test -- --run src/lib/catalog-overrides.test.ts
```

Expected: all override tests pass and the raw fixture remains unchanged.

- [ ] **Step 7: Read-only Git checkpoint**

Run `git diff --check` and `git status --short`. Expected: no whitespace errors; existing user changes and untracked `.playwright-cli/` and `test-results/` remain preserved.

### Task 2: Make the validated catalog effective everywhere

**Files:**
- Modify: `src/lib/catalog.ts`
- Modify: `src/lib/catalog.test.ts`

- [ ] **Step 1: Write the failing effective-catalog test**

Add to `src/lib/catalog.test.ts`:

```ts
it("uses the merchant-approved 9.90 USD price for the 15 existing PAT variants", () => {
  const affected = catalog.flatMap((product) => product.variants)
    .filter((variant) => /^PAT(?:0932|0974|1188|1191|187[2-7]S|206[7-9]|208[78])$/.test(variant.sku));

  expect(affected).toHaveLength(15);
  expect(affected.every((variant) => variant.price.amount === 9.9 && variant.price.currencyCode === "USD")).toBe(true);
  expect(new Set(affected.map((variant) => variant.sku)).size).toBe(15);
  expect(affected.filter((variant) => variant.availableForSale)).toHaveLength(9);
  expect(affected.filter((variant) => !variant.availableForSale)).toHaveLength(6);
});
```

- [ ] **Step 2: Run the catalog test to verify RED**

Run `npm test -- --run src/lib/catalog.test.ts`.

Expected: FAIL because the exported catalog still exposes zero amounts.

- [ ] **Step 3: Apply overrides before the public projection**

Modify `src/lib/catalog.ts`:

```ts
import { merchantCatalogPriceOverrides } from "@/config/catalog-overrides";
import { applyCatalogPriceOverrides } from "./catalog-overrides";

const rawCatalog = catalogData as CatalogProduct[];
const effectiveCatalog = applyCatalogPriceOverrides(rawCatalog, merchantCatalogPriceOverrides);
export const catalog: Product[] = effectiveCatalog.map(toPublicProduct);
```

Do not export or mutate `effectiveCatalog` or `rawCatalog`.

- [ ] **Step 4: Run catalog, cart, checkout, and presentation tests**

Run:

```powershell
npm test -- --run src/lib/catalog-overrides.test.ts src/lib/catalog.test.ts src/lib/catalog-public.test.ts src/store/cart-store.test.ts src/lib/cart.test.ts src/lib/checkout.test.ts src/components/product-presentation.test.tsx src/components/shop-grid.test.tsx
```

Expected: all selected tests pass. Synthetic true-zero formatter tests continue to expect `Free`; production catalog tests expect `$9.90`.

- [ ] **Step 5: Confirm raw evidence is untouched**

Run:

```powershell
git diff --exit-code -- src/data/real-catalog.json data/scraped config/catalog-sources.json
```

Expected: exit code 0 and no output.

### Task 3: Update browser behavior and evidence

**Files:**
- Modify: `qa/production-storefront.spec.js`
- Refresh: relevant Shop, product, unavailable-product, cart, and mobile files under `qa/screenshots/`

- [ ] **Step 1: Change production assertions before rebuilding**

Replace the category-page `Free` assertion with:

```js
await expect(page.locator(".product-card").filter({ hasText: "Free" })).toHaveCount(0);
const approvedPriceCards = page.locator(".product-card").filter({ hasText: "$9.90" });
await expect(approvedPriceCards).toHaveCount(15);
```

On the unavailable Victoria Sponge detail route, add:

```js
await expect(page.getByText("$9.90", { exact: true })).toBeVisible();
await expect(page.getByText("Currently unavailable").first()).toBeVisible();
await expect(page.getByRole("button", { name: /add to cart|unavailable/i })).toHaveCount(0);
```

For an available affected card, locate `Amigurumi Rabbit`, click Quick add, and assert its cart line contains `$9.90`. If the cart UI intentionally does not expose SKU, retain unit-level exact-SKU reconciliation proof instead of adding new visitor copy.

- [ ] **Step 2: Run browser test against the old static export to verify RED**

Run the cached Playwright desktop command with `QA_BASE_URL=http://localhost:4174`.

Expected: FAIL because the old export still renders `Free`.

- [ ] **Step 3: Build a fresh static export**

Run `npm run build`.

Expected: exit code 0 and `Generating static pages (126/126)`.

- [ ] **Step 4: Run focused desktop and mobile browser QA**

Run the cached Playwright suite with `--grep 'desktop storefront|mobile filter'`.

Expected: 2 tests pass, screenshots refresh, no `$0.00` or `Free` appears on affected production cards, and unavailable items remain blocked from purchase.

### Task 4: Final verification and design QA

**Files:**
- Modify: `design-qa.md`

- [ ] **Step 1: Run `npm test`**

Expected: all tests pass with zero failures.

- [ ] **Step 2: Run `npm run typecheck`**

Expected: exit code 0 with no TypeScript errors.

- [ ] **Step 3: Run `npm run build`**

Expected: exit code 0 and `Generating static pages (126/126)`.

- [ ] **Step 4: Run the complete production browser suite**

Use the cached local Playwright runner against `http://localhost:4174`.

Expected: 3/3 tests pass: desktop storefront, mobile filter/cart/product flow, and reduced motion.

- [ ] **Step 5: Compare source and implementation images together**

Open the user screenshot `C:\Users\app\AppData\Local\Temp\codex-clipboard-fd8240cc-b87b-4fe4-8d8c-3c49cdf59308.png` together with refreshed desktop and mobile Shop screenshots in one visual comparison input. Verify:

- `$9.90` replaces `Free` without changing card alignment.
- availability remains a separate English text node.
- unavailable details show `$9.90` without a purchase control.
- typography, spacing, tokens, image quality, copy, focus, responsive layout, and reduced motion retain the accepted presentation.

- [ ] **Step 6: Update `design-qa.md`**

Append source paths, implementation paths, viewport states, focused comparison evidence, RED-to-GREEN history, required fidelity surfaces, and `final result: passed` only if no P0/P1/P2 issue remains.

- [ ] **Step 7: Request independent read-only review**

Ask the reviewer to inspect raw-evidence preservation, exact 15-variant scope, SKU/variant identity, cart/checkout reconciliation, English-only output, unavailable purchase blocking, and test validity. The reviewer must not edit files.

- [ ] **Step 8: Verify reviewer findings independently**

Reproduce every finding before changing code. Apply any required fix through TDD, then repeat full tests, typecheck, build, browser QA, and visual comparison.

- [ ] **Step 9: Final read-only Git checkpoint**

Run:

```powershell
git diff --check
git status --short
git diff --exit-code -- src/data/real-catalog.json data/scraped config/catalog-sources.json
```

Expected: no whitespace errors; raw evidence unchanged; `.playwright-cli/` and `test-results/` remain untracked; no staging, commit, merge, push, PR, or deployment occurred.
