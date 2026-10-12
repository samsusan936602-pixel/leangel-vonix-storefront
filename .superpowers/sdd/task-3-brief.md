## Task 3: Verified Variant Selection Experience

**Files:**
- Modify: `src/lib/catalog-public.ts`
- Modify: `src/components/product-detail.tsx`
- Modify: `src/components/product-card.tsx`
- Modify: `src/store/cart-store.ts`
- Modify: `src/app/globals.css`
- Modify: `src/components/product-presentation.test.tsx`
- Modify: `src/store/cart-store.test.ts`

**Interfaces:**
- Consumes canonical `ProductVariant.selectedOptions`, `getActivePurchasableVariant`, and catalog-authoritative cart behavior.
- Produces `getVerifiedOptionGroups(product): VerifiedOptionGroup[]` and a selected canonical variant id.

- [ ] **Step 1: Write failing variant-group and UI tests**

Add pure tests:

```ts
const multiVariant = {
  ...catalog[0],
  variants: [
    { ...catalog[0].variants[0], id: "small-sage", title: "Small / Sage", selectedOptions: { Size: "Small", Color: "Sage" }, availableForSale: true },
    { ...catalog[0].variants[0], id: "large-sage", title: "Large / Sage", selectedOptions: { Size: "Large", Color: "Sage" }, price: { amount: 48, currencyCode: "USD" }, availableForSale: true },
    { ...catalog[0].variants[0], id: "small-clay", title: "Small / Clay", selectedOptions: { Size: "Small", Color: "Clay" }, availableForSale: false },
  ],
};

expect(getVerifiedOptionGroups(multiVariant)).toEqual([
  { name: "Size", values: ["Small", "Large"] },
  { name: "Color", values: ["Sage", "Clay"] },
]);
```

Add component tests that select `Large / Sage`, observe the `$48.00` price, add to cart, and assert canonical `large-sage`. Assert `Small / Clay` is visible but disabled. Assert a single Default variant has no `Options` group.

- [ ] **Step 2: Run focused tests and confirm RED**

Run:

```powershell
npm test -- src/components/product-presentation.test.tsx src/store/cart-store.test.ts src/lib/catalog-public.test.ts
```

Expected: FAIL because grouped verified-option helpers and disabled unavailable choices are not fully implemented.

- [ ] **Step 3: Implement verified option groups**

Add:

```ts
export interface VerifiedOptionGroup { name: string; values: string[] }

export function getVerifiedOptionGroups(product: Product): VerifiedOptionGroup[] {
  const names = [...new Set(product.variants.flatMap((variant) => Object.keys(variant.selectedOptions)))];
  return names.map((name) => ({
    name,
    values: [...new Set(product.variants.flatMap((variant) => variant.selectedOptions[name] ? [variant.selectedOptions[name]] : []))],
  })).filter((group) => group.values.length > 0);
}
```

Use complete-variant buttons when independently selecting option values would create a nonexistent combination. Each button displays verified option values/title, current price where useful, and disabled availability. Use `aria-pressed`, `disabled`, visible focus, and 44px mobile targets.

- [ ] **Step 4: Ensure selected-variant consistency**

Product detail state stores only a canonical variant id. Price, availability, SKU context, and Add to Cart derive from the matching `product.variants` entry. `addProduct` continues to resolve canonical variant data by id and never trusts caller fields.

- [ ] **Step 5: Add scoped styles**

Append selectors such as:

```css
.variant-options{display:grid;gap:14px;margin:24px 0}
.variant-option-list{display:flex;flex-wrap:wrap;gap:10px}
.variant-choice[aria-pressed="true"]{border-color:var(--forest);background:var(--parchment)}
.variant-choice:disabled{cursor:not-allowed;opacity:.5}
```

- [ ] **Step 6: Verify and commit**

Run focused tests, full `npm test`, and `npm run typecheck`; expect all to pass.

Commit:

```powershell
git commit -m "feat: add verified product variant selection"
```

