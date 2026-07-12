# Production Storefront Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver a complete, production-shaped Quiet Nature Studio storefront journey from product discovery through browser-session order confirmation without external commercial services or visitor-facing development language.

**Architecture:** A visitor-safe catalog projection and centralized purchasability policy feed the existing pages. Currency-safe cart and checkout modules own all state transitions behind a replaceable local `CommerceAdapter`; components render those rules and never inspect internal provenance. The current Next.js static export, Zustand persistence, visual system, and URL-backed filtering remain in place.

**Tech Stack:** Next.js 15 App Router static export, React 19, strict TypeScript, Zustand 5, Zod 4, Vitest 3, Testing Library, Phosphor Icons, Playwright CLI, existing global CSS.

## Global Constraints

- Preserve every current untracked user file, scraped record, source URL, audit record, image, and QA artifact.
- Never run `git reset --hard`, `git checkout --`, `git clean`, repository reinitialization, or destructive cleanup.
- Do not stage, commit, merge, push, create a branch, or create a pull request without explicit authorization.
- Do not install dependencies or connect Shopify, Stripe, payment, email, logistics, CMS, analytics, advertising, or another external service.
- Keep `output: "export"` and the expected 126-page static build unless a later user-approved plan explicitly changes the architecture.
- Keep Forest `#24483A`, Parchment `#F3EEE4`, Dusky Lavender `#8C7A96`, Soft Moss `#A8B395`, Muted Apricot `#D99370`, Charcoal `#242624`, Cormorant Garamond, Manrope, and Phosphor Icons.
- Do not expose `source`, source URLs, scrape timestamps, licensing state, audit state, internal development notes, or original-listing links in visitor component props, rendered HTML, metadata, or structured data.
- Visitor UI must not contain `demo`, `pre-launch`, `pending license`, `usage permission`, `placeholder`, `future service`, `original product page`, or equivalent development wording.
- Do not invent missing brand, materials, included items, skill, time, dimensions, sustainability, popularity, review, inventory, shipping, return, or fulfillment facts.
- Do not claim payment, inventory reservation, server order creation, email delivery, shipment, or fulfillment.
- Use strict TDD: add the focused failing test, run and confirm RED for the intended reason, make the minimum implementation, then run and confirm GREEN.
- When a test or browser behavior fails unexpectedly, stop and use superpowers:systematic-debugging before changing implementation.

---

## File Map

- Create `src/lib/catalog-public.ts`: visitor-safe projection, product validation, purchasability policy, facet discovery, and currency discovery.
- Create `src/lib/catalog-public.test.ts`: pure tests for projection, missing data, purchasability, currencies, and facets.
- Modify `src/lib/types.ts`: separate internal `CatalogProduct` from visitor-facing `Product`; add explicit availability and optional verified fields.
- Modify `src/lib/catalog.ts`: keep raw internal records private and export visitor-safe products.
- Modify `src/lib/catalog-filters.ts`: consume derived facets, treat unknown time as unknown, and require a currency context for price operations.
- Modify `src/lib/catalog-filters.test.ts`: cover empty facets, missing time, and mixed currencies.
- Modify `src/components/shop-grid.tsx`: derived facets, currency selector, facet counts, pagination/load-more, and visitor-safe collection copy.
- Modify `src/components/shop-grid.test.tsx`: dynamic collection behavior and URL compatibility.
- Modify `src/components/product-card.tsx`: shared purchasability, no false controls, and neutral presentation.
- Modify `src/components/product-detail.tsx`: visitor-only facts and no internal provenance.
- Modify `src/components/product-presentation.test.tsx`: absence and purchasing invariants.
- Modify `src/lib/cart.ts`: currency-safe lines, validation, migration, and totals.
- Modify `src/lib/cart.test.ts`: cart RED/GREEN coverage.
- Modify `src/store/cart-store.ts`: validated persisted state, explicit add result, remove support, and currency boundary.
- Modify `src/components/cart-drawer.tsx`: valid cart rendering and accessible dialog lifecycle.
- Modify `src/app/cart/page.tsx`: currency-safe summary and explicit remove behavior.
- Create `src/lib/checkout.ts`: frontend checkout validation, shipping presentation, totals, and session confirmation.
- Create `src/lib/checkout.test.ts`: pure checkout behavior.
- Modify `src/lib/commerce.ts`: replaceable local adapter contract and browser-session checkout result.
- Modify `src/components/checkout-form.tsx`: production-shaped frontend interaction without external side-effect claims.
- Create `src/components/checkout-form.test.tsx`: validation and confirmation component coverage.
- Modify visitor-copy surfaces under `src/app/` and `src/components/`: remove development language and unsupported claims or links.
- Create `src/lib/visitor-copy.test.ts`: repository-level rendered-copy guard for known visitor surfaces.
- Modify `src/app/globals.css`: scoped currency, facet-count, load-more, cart error, checkout error, and confirmation styles.
- Create `qa/production-storefront.spec.js`: desktop/mobile full-journey browser verification.
- Modify `design-qa.md`: append accepted production-storefront evidence and explicit technical limits.

## Task 1: Visitor-Safe Catalog and Purchasability Policy

**Files:**
- Create: `src/lib/catalog-public.ts`
- Create: `src/lib/catalog-public.test.ts`
- Modify: `src/lib/types.ts`
- Modify: `src/lib/catalog.ts`

**Interfaces:**
- Consumes: raw JSON records currently shaped like `Product`.
- Produces: `CatalogProduct`, visitor-safe `Product`, `ProductAvailability`, `toPublicProduct(product: CatalogProduct): Product`, `canAddToCart(product: Product): boolean`, `getCatalogCurrencies(products: Product[]): string[]`, and `deriveCatalogFacets(products: Product[]): CatalogFacets`.

- [ ] **Step 1: Write failing projection and purchasability tests**

Create `src/lib/catalog-public.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { catalogDataForTesting } from "./catalog";
import {
  canAddToCart,
  deriveCatalogFacets,
  getCatalogCurrencies,
  toPublicProduct,
} from "./catalog-public";

describe("public catalog projection", () => {
  it("removes all internal provenance from visitor products", () => {
    const product = toPublicProduct(catalogDataForTesting[0]);
    expect(product).not.toHaveProperty("source");
    expect(JSON.stringify(product)).not.toMatch(/license|fetchedAt|pageUrl|imageUrl/i);
  });

  it("requires a complete available variant before allowing add to cart", () => {
    const product = toPublicProduct(catalogDataForTesting[0]);
    expect(canAddToCart(product)).toBe(product.variants[0].availableForSale);
    expect(canAddToCart({ ...product, variants: [] })).toBe(false);
    expect(canAddToCart({
      ...product,
      variants: [{ ...product.variants[0], price: { amount: Number.NaN, currencyCode: "USD" } }],
    })).toBe(false);
  });

  it("derives only facts that exist in the catalog", () => {
    const products = catalogDataForTesting.map(toPublicProduct);
    expect(getCatalogCurrencies(products)).toEqual(["USD", "AUD"]);
    expect(deriveCatalogFacets(products).materials).toEqual([]);
    expect(deriveCatalogFacets(products).times).toEqual([]);
  });
});
```

- [ ] **Step 2: Run the focused test and confirm RED**

Run:

```powershell
npm test -- src/lib/catalog-public.test.ts
```

Expected: FAIL because `catalog-public.ts`, `CatalogProduct`, and `catalogDataForTesting` do not exist.

- [ ] **Step 3: Split internal and visitor-facing types**

In `src/lib/types.ts`, retain `Money` and `ProductVariant`, then replace the current product type boundary with:

```ts
export type ProductAvailability = "available" | "unavailable";

export interface Product {
  id: string;
  handle: string;
  title: string;
  brand?: string;
  tagline?: string;
  description: string;
  category: CraftCategory;
  categoryLabel: string;
  skillLevel?: "beginner" | "confident-beginner" | "intermediate";
  projectHours?: string;
  materials?: string[];
  includes?: string[];
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageAlt: string;
  colors?: string[];
  featured: boolean;
  availability: ProductAvailability;
  variants: ProductVariant[];
}

export interface CatalogProduct extends Omit<Product, "availability" | "skillLevel" | "projectHours"> {
  skillLevel: Product["skillLevel"] | "not-specified";
  projectHours: string;
  rating: number;
  reviewCount: number;
  source: {
    type: "scraped-pending-license";
    license: string;
    pageUrl: string;
    imageUrl: string;
    licenseUrl: string;
    fetchedAt: string;
  };
}
```

- [ ] **Step 4: Implement the visitor-safe projection and derived facts**

Create `src/lib/catalog-public.ts`:

```ts
import type { CatalogProduct, Product } from "./types";

export interface CatalogFacets {
  levels: NonNullable<Product["skillLevel"]>[];
  times: string[];
  materials: string[];
}

export function toPublicProduct(raw: CatalogProduct): Product {
  const { source: _source, rating: _rating, reviewCount: _reviewCount, ...safe } = raw;
  return {
    ...safe,
    tagline: safe.tagline || undefined,
    skillLevel: safe.skillLevel === "not-specified" ? undefined : safe.skillLevel,
    projectHours: safe.projectHours === "Not specified" ? undefined : safe.projectHours,
    materials: safe.materials?.length ? safe.materials : undefined,
    includes: safe.includes?.length ? safe.includes : undefined,
    colors: safe.colors?.length ? safe.colors : undefined,
    availability: safe.variants.some((variant) => variant.availableForSale)
      ? "available"
      : "unavailable",
  };
}

export function canAddToCart(product: Product): boolean {
  const variant = product.variants[0];
  return Boolean(
    product.availability === "available" &&
    variant &&
    variant.id &&
    variant.sku &&
    variant.availableForSale &&
    Number.isFinite(variant.price.amount) &&
    variant.price.amount >= 0 &&
    /^[A-Z]{3}$/.test(variant.price.currencyCode),
  );
}

export function getCatalogCurrencies(products: Product[]): string[] {
  return [...new Set(products.flatMap((product) =>
    product.variants.map((variant) => variant.price.currencyCode),
  ))];
}

export function deriveCatalogFacets(products: Product[]): CatalogFacets {
  return {
    levels: [...new Set(products.flatMap((product) => product.skillLevel ? [product.skillLevel] : []))],
    times: [...new Set(products.flatMap((product) => product.projectHours ? [product.projectHours] : []))],
    materials: [...new Set(products.flatMap((product) => product.materials ?? []))],
  };
}
```

- [ ] **Step 5: Keep raw data internal and export safe catalog data**

In `src/lib/catalog.ts`, replace the direct assertion/export with:

```ts
import { toPublicProduct } from "./catalog-public";
import type { CatalogProduct, CraftCategory, Product } from "./types";

const rawCatalog = catalogData as CatalogProduct[];
export const catalogDataForTesting = rawCatalog;
export const catalog: Product[] = rawCatalog.map(toPublicProduct);
```

Keep `getProductsByCategory`, `getFeaturedProducts`, `getProduct`, and `categories` consuming the safe `catalog` export.

- [ ] **Step 6: Run catalog tests and confirm GREEN**

Run:

```powershell
npm test -- src/lib/catalog-public.test.ts src/lib/catalog.test.ts src/components/product-presentation.test.tsx
npm run typecheck
```

Expected: focused tests pass. Typecheck may identify downstream code that still expects removed `rating`, `reviewCount`, or `source`; record those exact errors for Task 3 rather than weakening the type boundary.

- [ ] **Step 7: Report the task boundary without committing**

Run `git status --short`. Do not stage or commit. Report only the four intended Task 1 files plus pre-existing user files.

## Task 2: Dynamic Facets and Currency-Safe Catalog Operations

**Files:**
- Modify: `src/lib/catalog-filters.ts`
- Modify: `src/lib/catalog-filters.test.ts`
- Modify: `src/components/shop-grid.tsx`
- Modify: `src/components/shop-grid.test.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: safe `Product[]`, `deriveCatalogFacets`, and `getCatalogCurrencies` from Task 1.
- Produces: `CatalogFilterState.currency`, `getAvailableFilterOptions(products, currency)`, `getFacetCounts(products, state)`, currency-scoped `filterAndSortProducts`, and a 24-item initial collection with `Load more`.

- [ ] **Step 1: Write failing missing-time, mixed-currency, and facet tests**

Add to `src/lib/catalog-filters.test.ts`:

```ts
it("does not match products with unknown time to a time range", () => {
  const product = { ...catalog[0], projectHours: undefined };
  const result = filterAndSortProducts([product], {
    ...emptyCatalogFilterState,
    times: ["up-to-6"],
  });
  expect(result).toEqual([]);
});

it("filters and sorts prices only inside the selected currency", () => {
  const usd = { ...catalog[0], id: "usd", variants: [{ ...catalog[0].variants[0], price: { amount: 50, currencyCode: "USD" } }] };
  const aud = { ...catalog[1], id: "aud", variants: [{ ...catalog[1].variants[0], price: { amount: 10, currencyCode: "AUD" } }] };
  const result = filterAndSortProducts([usd, aud], {
    ...emptyCatalogFilterState,
    currency: "USD",
    sort: "price-low",
  });
  expect(result.map((product) => product.id)).toEqual(["usd"]);
});

it("omits filter groups that have no catalog values", () => {
  const options = getAvailableFilterOptions(catalog);
  expect(options.materials).toEqual([]);
  expect(options.times).toEqual([]);
});
```

- [ ] **Step 2: Run focused filter tests and confirm RED**

Run `npm test -- src/lib/catalog-filters.test.ts`.

Expected: FAIL because `currency` and `getAvailableFilterOptions` are missing and unknown time currently parses as zero.

- [ ] **Step 3: Implement currency and dynamic option rules**

Update `CatalogFilterState`:

```ts
export interface CatalogFilterState {
  query: string;
  currency: string;
  categories: CraftCategory[];
  prices: PriceFilter[];
  levels: SkillFilter[];
  times: TimeFilter[];
  materials: string[];
  sort: CatalogSort;
}
```

Set `emptyCatalogFilterState.currency` to `""`, parse/serialize a `currency` parameter only when present, and replace time normalization with:

```ts
const lowerProjectHours = (value?: string): number | null => {
  if (!value) return null;
  const match = value.match(/\d+/);
  return match ? Number.parseInt(match[0], 10) : null;
};
```

Require `hours !== null` before `matchesTime`, and require variant currency equality when `state.currency` is non-empty.

Export:

```ts
export function getAvailableFilterOptions(products: Product[]) {
  const levels = new Set(products.flatMap((product) => product.skillLevel ? [product.skillLevel] : []));
  const materials = new Set(products.flatMap((product) => product.materials ?? []).map(slugify));
  const hasTime = products.some((product) => lowerProjectHours(product.projectHours) !== null);
  return {
    categories: categoryOptions,
    prices: priceOptions,
    levels: levelOptions.filter((option) => levels.has(option.value)),
    times: hasTime ? timeOptions : [],
    materials: materialOptions.filter((option) => materials.has(option.value)),
  };
}
```

- [ ] **Step 4: Write failing component tests for currency, empty groups, counts, and load more**

Add to `src/components/shop-grid.test.tsx`:

```tsx
it("shows only data-backed facets and loads products in batches", () => {
  render(<ShopGrid products={catalog} />);
  expect(screen.queryByText("Project time")).not.toBeInTheDocument();
  expect(screen.queryByText("Material")).not.toBeInTheDocument();
  expect(screen.getAllByRole("article")).toHaveLength(24);
  fireEvent.click(screen.getByRole("button", { name: /load more/i }));
  expect(screen.getAllByRole("article")).toHaveLength(48);
});

it("selects a currency before price filtering", () => {
  render(<ShopGrid products={catalog} />);
  fireEvent.change(screen.getByRole("combobox", { name: /currency/i }), { target: { value: "AUD" } });
  expect(window.location.search).toContain("currency=AUD");
  expect(screen.getByText("3 thoughtfully curated kits")).toBeInTheDocument();
});
```

- [ ] **Step 5: Run component tests and confirm RED**

Run `npm test -- src/components/shop-grid.test.tsx`.

Expected: FAIL because all 100 cards render, static empty facet groups remain, and there is no currency selector.

- [ ] **Step 6: Implement dynamic collection controls**

In `ShopGrid`, derive currencies and options, default currency to the first discovered currency only when more than one exists, render only non-empty groups, and add:

```tsx
const PAGE_SIZE = 24;
const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
const filtered = useMemo(() => filterAndSortProducts(products, filters), [products, filters]);
const visible = filtered.slice(0, visibleLimit);

{currencies.length > 1 && (
  <label className="catalog-currency">
    Currency
    <select
      aria-label="Catalog currency"
      value={filters.currency}
      onChange={(event) => updateFilters({ ...filters, currency: event.target.value, prices: [] })}
    >
      {currencies.map((currency) => <option key={currency}>{currency}</option>)}
    </select>
  </label>
)}

{visibleLimit < filtered.length && (
  <button className="button catalog-load-more" onClick={() => setVisibleLimit((limit) => limit + PAGE_SIZE)}>
    Load more
  </button>
)}
```

Reset `visibleLimit` to `PAGE_SIZE` when normalized filters change. Use the filtered total for the live result count and the sliced result only for rendered cards.

- [ ] **Step 7: Add scoped styles**

Append only:

```css
.catalog-currency{display:flex;align-items:center;gap:10px}
.catalog-load-more{display:flex;margin:48px auto 0}
.catalog-facet-count{margin-left:auto;color:#777;font-size:10px}
```

Use the existing mobile toolbar media query to keep the currency selector on the second row without horizontal overflow.

- [ ] **Step 8: Run filter/component tests and typecheck**

Run:

```powershell
npm test -- src/lib/catalog-filters.test.ts src/components/shop-grid.test.tsx
npm run typecheck
```

Expected: tests and typecheck pass.

- [ ] **Step 9: Report the task boundary without committing**

Run `git status --short`. Do not stage or commit.

## Task 3: Honest Product Cards and Product Details

**Files:**
- Modify: `src/components/product-card.tsx`
- Modify: `src/components/product-detail.tsx`
- Modify: `src/components/product-presentation.test.tsx`

**Interfaces:**
- Consumes: visitor-safe `Product` and `canAddToCart` from Task 1.
- Produces: consistent purchasing controls with no internal provenance, ratings, or non-functional Wishlist action.

- [ ] **Step 1: Replace presentation tests with visitor-surface invariants**

Add these cases to `src/components/product-presentation.test.tsx`:

```tsx
it("does not expose internal catalog provenance", () => {
  render(<ProductDetail product={catalog[0]} />);
  expect(screen.queryByText(/license|permission|original product|captured|listing/i)).not.toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /original product/i })).not.toBeInTheDocument();
});

it("does not allow unavailable products through card or detail controls", () => {
  const unavailable = {
    ...catalog[0],
    availability: "unavailable" as const,
    variants: [{ ...catalog[0].variants[0], availableForSale: false }],
  };
  const { rerender } = render(<ProductCard product={unavailable} />);
  expect(screen.queryByRole("button", { name: /quick add/i })).not.toBeInTheDocument();
  rerender(<ProductDetail product={unavailable} />);
  expect(screen.getByRole("button", { name: /unavailable/i })).toBeDisabled();
});

it("omits empty facts and non-functional wishlist controls", () => {
  render(<ProductDetail product={{ ...catalog[0], materials: undefined, includes: undefined }} />);
  expect(screen.queryByText("Materials")).not.toBeInTheDocument();
  expect(screen.queryByText("Included")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /wishlist|save/i })).not.toBeInTheDocument();
});
```

- [ ] **Step 2: Run presentation tests and confirm RED**

Run `npm test -- src/components/product-presentation.test.tsx`.

Expected: FAIL because source notes and Wishlist controls render and card Quick add ignores availability.

- [ ] **Step 3: Implement consistent product controls**

In `ProductCard`, import `canAddToCart`, remove `Heart` and the Wishlist button, and replace Quick add with:

```tsx
{canAddToCart(product) && (
  <button className="quick-add" onClick={() => addProduct(product)}>Quick add</button>
)}
```

In `ProductDetail`, remove rating, gallery/source notes, source link, and Wishlist controls. Use:

```tsx
const purchasable = canAddToCart(product);

<div className="buy-row">
  <button className="button" onClick={() => add(product)} disabled={!purchasable}>
    {purchasable ? `Add to cart · ${price}` : "Unavailable"}
  </button>
</div>
```

Render `product.includes?.length` and `product.materials?.length` defensively.

- [ ] **Step 4: Run tests and typecheck**

Run:

```powershell
npm test -- src/components/product-presentation.test.tsx src/lib/catalog-public.test.ts
npm run typecheck
```

Expected: pass.

- [ ] **Step 5: Report the task boundary without committing**

Run `git status --short`. Do not stage or commit.

## Task 4: Currency-Safe Cart State and Persistence

**Files:**
- Modify: `src/lib/types.ts`
- Modify: `src/lib/cart.ts`
- Modify: `src/lib/cart.test.ts`
- Modify: `src/store/cart-store.ts`
- Modify: `src/app/cart/page.tsx`

**Interfaces:**
- Consumes: `Product`, `canAddToCart`.
- Produces: `CartLine.currencyCode`, `AddProductResult`, `validateCartLines`, `cartCurrency`, safe `cartSubtotal`, `removeLine`, and a versioned persisted store.

- [ ] **Step 1: Write failing currency and validation tests**

Add to `src/lib/cart.test.ts`:

```ts
it("rejects a product in a different currency from the cart", () => {
  const usd = { ...line, currencyCode: "USD" };
  const aud = { ...line, variantId: "aud", currencyCode: "AUD" };
  expect(addCartItem([usd], aud)).toEqual({ ok: false, reason: "currency-mismatch", lines: [usd] });
});

it("drops malformed restored lines", () => {
  expect(validateCartLines([
    { ...line, quantity: 1, currencyCode: "USD" },
    { ...line, variantId: "bad", quantity: 0, currencyCode: "USD" },
  ])).toHaveLength(1);
});

it("never totals mixed currencies", () => {
  expect(() => cartSubtotal([
    { ...line, currencyCode: "USD" },
    { ...line, variantId: "aud", currencyCode: "AUD" },
  ])).toThrow("Mixed currencies cannot be totaled");
});
```

- [ ] **Step 2: Run cart tests and confirm RED**

Run `npm test -- src/lib/cart.test.ts`.

Expected: FAIL because cart lines have no currency and `addCartItem` does not return a result object.

- [ ] **Step 3: Implement pure currency-safe cart functions**

Add `currencyCode: string` to `CartLine`, then define:

```ts
export type AddCartItemResult =
  | { ok: true; lines: CartLine[] }
  | { ok: false; reason: "currency-mismatch"; lines: CartLine[] };

export function cartCurrency(lines: CartLine[]): string | null {
  return lines[0]?.currencyCode ?? null;
}

export function validateCartLines(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];
  return value.filter((line): line is CartLine => Boolean(
    line && typeof line === "object" &&
    typeof line.variantId === "string" &&
    typeof line.productHandle === "string" &&
    typeof line.title === "string" &&
    typeof line.price === "number" && Number.isFinite(line.price) && line.price >= 0 &&
    typeof line.currencyCode === "string" && /^[A-Z]{3}$/.test(line.currencyCode) &&
    Number.isInteger(line.quantity) && line.quantity > 0,
  ));
}
```

Change `addCartItem` to return `AddCartItemResult`; return `currency-mismatch` without mutation when the cart currency differs. Make `cartSubtotal` throw on more than one unique currency.

- [ ] **Step 4: Update the Zustand store with explicit results and migration**

Change the store interface:

```ts
interface CartState {
  lines: CartLine[];
  open: boolean;
  message: "currency-mismatch" | null;
  addProduct: (product: Product) => boolean;
  removeLine: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  setOpen: (open: boolean) => void;
  clearMessage: () => void;
  clear: () => void;
}
```

Before add, call `canAddToCart`. Include `currencyCode` when creating the line. Configure Zustand persistence with `version: 2`, validate restored lines in `merge`, and do not persist `open` or `message`.

- [ ] **Step 5: Update the cart page to format currency and remove lines**

Use one `Intl.NumberFormat` created from `cartCurrency(lines)`, add accessible labels to quantity controls, add a `Remove` button wired to `removeLine`, and remove dollar-sign string concatenation.

- [ ] **Step 6: Run cart and catalog tests**

Run:

```powershell
npm test -- src/lib/cart.test.ts src/lib/catalog-public.test.ts
npm run typecheck
```

Expected: pass.

- [ ] **Step 7: Report the task boundary without committing**

Run `git status --short`. Do not stage or commit.

## Task 5: Accessible Cart Drawer and Cart Error Recovery

**Files:**
- Modify: `src/components/cart-drawer.tsx`
- Create: `src/components/cart-drawer.test.tsx`
- Modify: `src/components/header.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: Task 4 cart store.
- Produces: modal lifecycle matching the filter drawer plus an accessible currency-mismatch recovery message.

- [ ] **Step 1: Write failing dialog lifecycle tests**

Create `src/components/cart-drawer.test.tsx` with store reset in `beforeEach` and:

```tsx
it("contains focus, closes with Escape, and restores the cart trigger", () => {
  render(<><button id="cart-trigger">Cart</button><CartDrawer /></>);
  useCartStore.getState().setOpen(true);
  const dialog = screen.getByRole("dialog", { name: "Shopping cart" });
  expect(dialog).toBeVisible();
  fireEvent.keyDown(document, { key: "Escape" });
  expect(dialog).not.toBeVisible();
  expect(document.getElementById("cart-trigger")).toHaveFocus();
});

it("announces a currency mismatch without changing the cart", () => {
  useCartStore.setState({ message: "currency-mismatch" });
  render(<CartDrawer />);
  expect(screen.getByRole("alert")).toHaveTextContent(/one currency/i);
});
```

- [ ] **Step 2: Run the drawer test and confirm RED**

Run `npm test -- src/components/cart-drawer.test.tsx`.

Expected: FAIL because the drawer has no lifecycle management or alert.

- [ ] **Step 3: Implement the dialog lifecycle**

Add a drawer ref and `useEffect` mirroring the proven filter-drawer behavior: focus the close button on open, trap Tab/Shift+Tab, close on Escape, save and restore body overflow, and restore focus to the header cart trigger. Give the header trigger a stable `id="cart-trigger"` in `src/components/header.tsx` if it does not already have one.

Render the store message as:

```tsx
{message === "currency-mismatch" && (
  <div className="cart-message" role="alert">
    <p>Your cart can contain one currency at a time.</p>
    <button onClick={clearMessage}>Dismiss</button>
  </div>
)}
```

Format all prices with the cart currency and add a Remove button per line.

- [ ] **Step 4: Add scoped error styles**

Append:

```css
.cart-message{margin:18px 30px 0;padding:16px;border-left:3px solid var(--apricot);background:var(--parchment)}
.cart-message p{margin:0 0 10px}
.cart-message button{border:0;background:none;padding:0;text-decoration:underline;cursor:pointer}
```

- [ ] **Step 5: Run drawer, cart, and type tests**

Run:

```powershell
npm test -- src/components/cart-drawer.test.tsx src/lib/cart.test.ts
npm run typecheck
```

Expected: pass.

- [ ] **Step 6: Report the task boundary without committing**

Run `git status --short`. Do not stage or commit.

## Task 6: Frontend Checkout Domain and Local Commerce Adapter

**Files:**
- Create: `src/lib/checkout.ts`
- Create: `src/lib/checkout.test.ts`
- Modify: `src/lib/commerce.ts`

**Interfaces:**
- Consumes: validated same-currency `CartLine[]`.
- Produces: `CheckoutFields`, `CheckoutErrors`, `CheckoutQuote`, `CheckoutConfirmation`, `validateCheckout`, `createCheckoutQuote`, and `CommerceAdapter.submitCheckout`.

- [ ] **Step 1: Write failing checkout-domain tests**

Create `src/lib/checkout.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { createCheckoutQuote, validateCheckout } from "./checkout";

const valid = {
  email: "maker@example.com",
  firstName: "River",
  lastName: "Stone",
  address: "10 Pine Street",
  city: "Boulder",
  region: "CO",
  postalCode: "80301",
};

it("associates errors with every required field", () => {
  expect(validateCheckout({ ...valid, email: "", postalCode: "x" })).toEqual({
    email: "Enter a valid email address.",
    postalCode: "Enter a valid 5-digit ZIP code.",
  });
});

it("creates a currency-preserving presentation quote", () => {
  const quote = createCheckoutQuote([{ variantId: "v", productHandle: "p", title: "Kit", variantTitle: "Default", price: 40, image: "/kit.jpg", quantity: 2, currencyCode: "USD" }]);
  expect(quote).toEqual({ currencyCode: "USD", subtotal: 80, shipping: 0, total: 80 });
});

it("rejects empty and mixed-currency carts", () => {
  expect(() => createCheckoutQuote([])).toThrow("Cart is empty");
});
```

- [ ] **Step 2: Run checkout tests and confirm RED**

Run `npm test -- src/lib/checkout.test.ts`.

Expected: FAIL because `checkout.ts` does not exist.

- [ ] **Step 3: Implement pure validation, quote, and confirmation types**

Create `src/lib/checkout.ts` with:

```ts
import { cartCurrency, cartSubtotal } from "./cart";
import type { CartLine } from "./types";

export interface CheckoutFields {
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  region: string;
  postalCode: string;
}
export type CheckoutErrors = Partial<Record<keyof CheckoutFields, string>>;
export interface CheckoutQuote { currencyCode: string; subtotal: number; shipping: number; total: number }
export interface CheckoutConfirmation { id: string; createdAt: string; currencyCode: string; total: number; itemCount: number }

export function validateCheckout(fields: CheckoutFields): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (!/^\S+@\S+\.\S+$/.test(fields.email)) errors.email = "Enter a valid email address.";
  if (!fields.firstName.trim()) errors.firstName = "Enter your first name.";
  if (!fields.lastName.trim()) errors.lastName = "Enter your last name.";
  if (!fields.address.trim()) errors.address = "Enter your address.";
  if (!fields.city.trim()) errors.city = "Enter your city.";
  if (!fields.region.trim()) errors.region = "Select your state.";
  if (!/^\d{5}$/.test(fields.postalCode)) errors.postalCode = "Enter a valid 5-digit ZIP code.";
  return errors;
}

export function createCheckoutQuote(lines: CartLine[]): CheckoutQuote {
  const currencyCode = cartCurrency(lines);
  if (!currencyCode) throw new Error("Cart is empty");
  const subtotal = cartSubtotal(lines);
  const shipping = subtotal >= 75 ? 0 : 7.95;
  return { currencyCode, subtotal, shipping, total: subtotal + shipping };
}
```

Do not calculate or label taxes in this frontend-only phase.

- [ ] **Step 4: Replace the adapter checkout contract**

In `src/lib/commerce.ts`, replace `CheckoutResult` and `createCheckout` with:

```ts
export interface SubmitCheckoutInput {
  fields: CheckoutFields;
  lines: CartLine[];
  quote: CheckoutQuote;
}

export interface CommerceAdapter {
  listProducts(query?: ProductQuery): Promise<Product[]>;
  getProduct(handle: string): Promise<Product | null>;
  submitCheckout(input: SubmitCheckoutInput): Promise<CheckoutConfirmation>;
}
```

Implement `LocalCommerceAdapter.submitCheckout` by revalidating fields and quote, then returning:

```ts
return {
  id: `QNS-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
  createdAt: new Date().toISOString(),
  currencyCode: input.quote.currencyCode,
  total: input.quote.total,
  itemCount: input.lines.reduce((sum, line) => sum + line.quantity, 0),
};
```

This object is a browser interaction result only; the UI must not describe it as paid, transmitted, reserved, emailed, or fulfilled.

- [ ] **Step 5: Run checkout and type tests**

Run:

```powershell
npm test -- src/lib/checkout.test.ts
npm run typecheck
```

Expected: pass after downstream checkout component compile errors are addressed in Task 7, or fail only at the old `createCheckout` consumer with the exact expected signature mismatch.

- [ ] **Step 6: Report the task boundary without committing**

Run `git status --short`. Do not stage or commit.

## Task 7: Checkout Form and Browser-Session Confirmation

**Files:**
- Modify: `src/components/checkout-form.tsx`
- Create: `src/components/checkout-form.test.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: Task 6 checkout domain/adapter and Task 4 cart store.
- Produces: accessible form validation, guarded submission, session confirmation, and no external side-effect claims.

- [ ] **Step 1: Write failing form and confirmation tests**

Create `src/components/checkout-form.test.tsx`:

```tsx
it("focuses the first invalid field and renders associated errors", async () => {
  seedUsdCart();
  render(<CheckoutForm />);
  fireEvent.click(screen.getByRole("button", { name: /place order/i }));
  expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "Email" })).toHaveFocus();
});

it("shows a browser-session confirmation without external side-effect claims", async () => {
  seedUsdCart();
  render(<CheckoutForm />);
  fillValidCheckoutFields();
  fireEvent.click(screen.getByRole("button", { name: /place order/i }));
  expect(await screen.findByRole("heading", { name: "Order confirmed" })).toBeInTheDocument();
  expect(screen.queryByText(/paid|email sent|shipped|reserved|demo/i)).not.toBeInTheDocument();
});
```

Define `seedUsdCart` and `fillValidCheckoutFields` in the same test file using `useCartStore.setState` and Testing Library `fireEvent`; do not add `user-event`.

- [ ] **Step 2: Run the form test and confirm RED**

Run `npm test -- src/components/checkout-form.test.tsx`.

Expected: FAIL because the current form relies on native validation, calculates tax, contains development wording, and uses a hard-coded confirmation.

- [ ] **Step 3: Implement controlled accessible checkout fields**

Use `CheckoutFields` state and `CheckoutErrors`. For each field render:

```tsx
<label htmlFor="checkout-email">Email</label>
<input
  id="checkout-email"
  ref={emailRef}
  value={fields.email}
  onChange={(event) => setFields({ ...fields, email: event.target.value })}
  aria-invalid={Boolean(errors.email)}
  aria-describedby={errors.email ? "checkout-email-error" : undefined}
/>
{errors.email && <p id="checkout-email-error" className="field-error">{errors.email}</p>}
```

Apply the same pattern to every required field. On submit, validate, focus the first invalid field from a ref map, create the quote, await `commerce.submitCheckout`, save only the returned confirmation in `sessionStorage` under `qns-checkout-confirmation`, clear the cart, and render confirmation.

- [ ] **Step 4: Replace checkout presentation**

Remove all demo/development alerts, payment placeholders, tax calculation, marketing checkbox, legal acknowledgement tied to draft policies, and hard-coded order id. Keep contact, delivery, one presentation shipping method, order summary, and `Place order`.

Render confirmation as:

```tsx
<section className="checkout-success">
  <CheckCircle weight="thin" />
  <p className="eyebrow">ORDER {confirmation.id}</p>
  <h1>Order confirmed</h1>
  <p>Your order summary is ready.</p>
  <p>{confirmation.itemCount} items · {formatMoney(confirmation.total, confirmation.currencyCode)}</p>
  <Link href="/" className="button">Return home</Link>
</section>
```

Do not add claims about payment, transmission, inventory, email, shipping, or fulfillment.

- [ ] **Step 5: Add field and confirmation styles**

Append:

```css
.field-error{color:#8b2f26;font-size:12px;margin:7px 0 0}
.checkout-form [aria-invalid="true"]{border-color:#8b2f26}
.checkout-success{max-width:720px;margin:0 auto;padding:100px 24px;text-align:center}
```

- [ ] **Step 6: Run checkout tests and typecheck**

Run:

```powershell
npm test -- src/lib/checkout.test.ts src/components/checkout-form.test.tsx
npm run typecheck
```

Expected: pass.

- [ ] **Step 7: Report the task boundary without committing**

Run `git status --short`. Do not stage or commit.

## Task 8: Remove Unsupported Claims and Development Language Site-Wide

**Files:**
- Create: `src/lib/visitor-copy.test.ts`
- Modify: `src/app/page.tsx`
- Modify: `src/app/faq/page.tsx`
- Modify: `src/app/account/page.tsx`
- Modify: `src/app/forgot-password/page.tsx`
- Modify: `src/app/privacy-choices/page.tsx`
- Modify: `src/app/policies/[policy]/page.tsx`
- Modify: `src/components/footer.tsx`
- Modify: `src/components/header.tsx`
- Modify: `src/components/auth-form.tsx`
- Modify: `src/components/shop-grid.tsx`
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Consumes: completed visitor pages from Tasks 1-7.
- Produces: neutral, supportable visitor copy and no discoverable links to incomplete account, privacy-control, newsletter, best-seller, or policy experiences.

- [ ] **Step 1: Write a failing rendered-copy guard**

Create `src/lib/visitor-copy.test.ts` and render the visitor surfaces that do not require routing:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";
import { Footer } from "@/components/footer";
import { ShopGrid } from "@/components/shop-grid";
import { catalog } from "./catalog";

const forbidden = /demo|pre-launch|pending license|usage permission|placeholder|future service|original product|best sellers|most-loved/i;

describe("visitor copy", () => {
  it("does not render internal or unsupported language", () => {
    const { container, rerender } = render(<Home />);
    expect(container.textContent).not.toMatch(forbidden);
    rerender(<ShopGrid products={catalog} />);
    expect(container.textContent).not.toMatch(forbidden);
    rerender(<Footer />);
    expect(container.textContent).not.toMatch(forbidden);
  });

  it("does not link visitors to incomplete account or privacy controls", () => {
    render(<Footer />);
    expect(screen.queryByRole("link", { name: /privacy choices/i })).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the copy guard and confirm RED**

Run `npm test -- src/lib/visitor-copy.test.ts`.

Expected: FAIL on Best Sellers, most-loved, demo newsletter/footer, collection review copy, and incomplete privacy link.

- [ ] **Step 3: Replace home and collection claims**

In `src/app/page.tsx`:

- Replace `BEST SELLERS` with `FEATURED PROJECTS`.
- Replace `Our most-loved kits` with `A project for every kind of maker`.
- Replace unsupported `?mood=unwind` and `?mood=gift` links with `/shop` until those filters exist.
- Keep `?level=beginner` because it is implemented.

In `ShopGrid`, replace the source-review paragraph with `Explore creative projects across crochet, embroidery, painting, clay craft, and bookbinding.`

- [ ] **Step 4: Remove incomplete global entry points**

In `Header`, remove the Account link until a persistent account service exists. In `Footer`, remove New Arrivals, Best Sellers, newsletter form, Privacy Choices, and development footer labels. Use:

```tsx
<div className="footer-bottom">
  <span>© 2026 Quiet Nature Studio</span>
  <span>Creative projects for adults</span>
</div>
```

Keep direct routes on disk for now to avoid destructive deletion, but ensure Header/Footer/Home do not link to unfinished account, password-reset, privacy-control, or draft-policy actions.

- [ ] **Step 5: Make remaining directly accessible pages neutral**

For `/account`, `/forgot-password`, and `/privacy-choices`, replace interactive incomplete experiences with a standard informational page that does not claim a service exists:

```tsx
export default function Page() {
  return <div className="standard-page narrow">
    <p className="eyebrow">QUIET NATURE STUDIO</p>
    <h1>Keep making</h1>
    <p>Explore the collection and save your next project in your cart.</p>
    <Link href="/shop" className="button">Explore kits</Link>
  </div>;
}
```

Use route-specific neutral headings, but do not render forms that pretend to save, transmit, authenticate, or honor a privacy request.

- [ ] **Step 6: Remove policy and FAQ claims not supported by operations**

Keep general informational content, but remove proposed processing times, return windows, company placeholders, future-system descriptions, and legal-review notes from visitor copy. FAQ answers must describe product discovery and the current onsite experience only; do not promise included items, shipping, returns, support SLAs, or legal rights handling that are not implemented.

- [ ] **Step 7: Add safe default metadata without indexing controls**

Keep the user-approved public-deployment posture. In `layout.tsx`, use visitor-safe title/description only:

```ts
export const metadata: Metadata = {
  title: { default: "Quiet Nature Studio | Creative Projects for Adults", template: "%s | Quiet Nature Studio" },
  description: "Creative projects for crochet, embroidery, painting, clay craft, and bookbinding.",
  icons: { icon: "/images/embroidery-kit.jpg" },
};
```

Do not add noindex, pre-launch metadata, licensing metadata, Product offers, inventory structured data, or unsupported Organization facts in this phase.

- [ ] **Step 8: Run copy, component, and type tests**

Run:

```powershell
npm test -- src/lib/visitor-copy.test.ts src/components/product-presentation.test.tsx src/components/shop-grid.test.tsx
npm run typecheck
```

Expected: pass.

- [ ] **Step 9: Search all visitor source for forbidden language**

Run:

```powershell
rg -n -i "demo|pre-launch|pending license|usage permission|placeholder|future service|original product page|best sellers|most-loved" src/app src/components
```

Expected: no matches in visitor-rendered copy. Test names may match only outside `src/app` and `src/components`.

- [ ] **Step 10: Report the task boundary without committing**

Run `git status --short`. Do not stage or commit.

## Task 9: Complete Automated Regression and Production Build

**Files:**
- Modify as required only when a failing existing test proves a regression in Tasks 1-8.

**Interfaces:**
- Consumes: complete frontend implementation.
- Produces: a green automated baseline before browser QA.

- [ ] **Step 1: Run the full test suite**

Run `npm test`.

Expected: every test file passes with zero failed tests.

- [ ] **Step 2: If a test fails, use systematic debugging**

Read the first failure, reproduce it with the narrowest test command, identify whether the requirement or implementation is wrong, and invoke `superpowers:systematic-debugging` before editing. Do not update snapshots or weaken assertions to manufacture GREEN.

- [ ] **Step 3: Run type checking**

Run `npm run typecheck`.

Expected: exit 0 with no TypeScript errors.

- [ ] **Step 4: Run the production build**

Run `npm run build`.

Expected: exit 0 and 126 generated static pages. If the count differs, identify the exact route change before accepting it.

- [ ] **Step 5: Re-run tests after any build-driven fix**

Run `npm test && npm run typecheck && npm run build` using PowerShell-safe sequential commands and stop on the first non-zero exit.

Expected: all three commands exit 0.

- [ ] **Step 6: Report the task boundary without committing**

Run `git status --short`. Do not stage or commit.

## Task 10: Real-Browser Storefront QA and Evidence

**Files:**
- Create: `qa/production-storefront.spec.js`
- Create through Playwright: `qa/screenshots/production-home-1440x1000.png`
- Create through Playwright: `qa/screenshots/production-shop-1440x1000.png`
- Create through Playwright: `qa/screenshots/production-product-1440x1000.png`
- Create through Playwright: `qa/screenshots/production-cart-1440x1000.png`
- Create through Playwright: `qa/screenshots/production-checkout-1440x1000.png`
- Create through Playwright: `qa/screenshots/production-confirmation-1440x1000.png`
- Create through Playwright: `qa/screenshots/production-shop-390x844.png`
- Create through Playwright: `qa/screenshots/production-cart-390x844.png`
- Modify: `design-qa.md`

**Interfaces:**
- Consumes: production static export or production-mode server.
- Produces: accepted visual evidence, keyboard/behavior evidence, console/overflow evidence, and an accurate QA record.

- [ ] **Step 1: Write the browser test before running it**

Create `qa/production-storefront.spec.js` with two tests using the existing `@playwright/test` style from `qa/real-catalog.spec.js`:

```js
const { test, expect } = require("@playwright/test");
const baseURL = process.env.QA_BASE_URL || "http://localhost:3001";
test.setTimeout(120_000);

function runtimeErrors(page) {
  const errors = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

test("desktop storefront journey", async ({ page }) => {
  const errors = runtimeErrors(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(baseURL, { waitUntil: "domcontentloaded" });
  await expect(page.getByText("FEATURED PROJECTS")).toBeVisible();
  await expect(page.getByText(/demo|pre-launch|permission pending/i)).toHaveCount(0);
  await page.goto(`${baseURL}/shop`, { waitUntil: "domcontentloaded" });
  await expect(page.locator(".product-card")).toHaveCount(24);
  await page.getByRole("button", { name: /quick add/i }).first().click();
  await expect(page.getByRole("dialog", { name: "Shopping cart" })).toBeVisible();
  await page.getByRole("link", { name: /continue to checkout/i }).click();
  await expect(page.getByRole("button", { name: /place order/i })).toBeVisible();
  expect(errors).toEqual([]);
});

test("mobile collection and cart keyboard flow", async ({ page }) => {
  const errors = runtimeErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${baseURL}/shop`, { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Open mobile filters" }).click();
  await expect(page.getByRole("dialog", { name: "Filter kits" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open mobile filters" })).toBeFocused();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
```

Extend the desktop test with valid form filling, first-error focus, order confirmation, and forbidden-copy checks after the initial RED run.

- [ ] **Step 2: Run the browser test and confirm RED if coverage exposes a missing behavior**

Start the production output using the existing authorized local serving approach, then run:

```powershell
npx --yes --package @playwright/test playwright test qa/production-storefront.spec.js
```

Expected before final fixes: any remaining requirement gap fails with a specific assertion. If all assertions already pass, record GREEN and do not make speculative changes.

- [ ] **Step 3: Fix only proven browser gaps with TDD**

For each browser failure, first add or tighten the narrowest unit/component test that reproduces the underlying behavior, confirm RED, implement the minimum fix, confirm GREEN, then rerun the failing browser scenario.

- [ ] **Step 4: Capture desktop evidence in journey order**

Using Playwright CLI with fresh snapshots before element references, capture the six specified 1440x1000 screenshots. Disable animations, wait for images to complete, and capture the viewport state that demonstrates each step.

- [ ] **Step 5: Capture mobile evidence**

At 390x844, capture the collection toolbar/cards and the open cart drawer. Verify filter and cart Escape behavior, Tab/Shift+Tab containment, trigger focus restoration, body scroll restoration, and no clipped sticky actions.

- [ ] **Step 6: Inspect every saved screenshot**

Open all eight files with the image viewer. Reject and recapture blank, loading, cropped, wrong-state, horizontally clipped, or visually broken evidence.

- [ ] **Step 7: Verify runtime invariants**

Require:

- 0 console errors and 0 page errors.
- No horizontal overflow at 1440x1000 and 390x844.
- No visitor-visible forbidden language.
- No unavailable Quick add.
- No mixed-currency total.
- URL filter restoration and Back/Forward behavior remain functional.
- Reduced-motion transitions report zero duration where required.
- All visible product images load with positive natural dimensions.

- [ ] **Step 8: Append the QA record**

Add a dated `Production storefront frontend` section to `design-qa.md` listing every accepted screenshot, viewport/state, interaction result, accessibility result, console/overflow result, and the technical fact that checkout state remains browser-local and no external side effect was tested. This fact belongs in internal QA documentation, not visitor UI.

- [ ] **Step 9: Run final verification after QA documentation**

Run:

```powershell
npm test
npm run typecheck
npm run build
git status --short
```

Expected: all tests pass, typecheck exits 0, the production build succeeds with the expected page count, all intended files remain unstaged, and no unauthorized commit exists.

- [ ] **Step 10: Apply verification-before-completion**

Invoke `superpowers:verification-before-completion`, read the fresh outputs from Step 9, compare the implementation line by line against the approved specification, and report any remaining limitation without describing the storefront as complete if a required check failed.

## Plan Self-Review Result

- Spec coverage: visitor-safe catalog, internal-data separation, dynamic facets, unknown-data omission, currency boundaries, product controls, cart persistence, dialog accessibility, checkout validation, browser-session confirmation, global copy cleanup, static build, and real-browser QA are mapped to Tasks 1-10.
- Scope: the tasks form one storefront journey but remain independently reviewable; external services and deployment are excluded.
- Completeness scan: every code-changing step includes concrete interfaces, code, commands, and expected results; no unfinished markers remain.
- Type consistency: `CatalogProduct`, `Product`, `ProductAvailability`, `CatalogFacets`, `CartLine.currencyCode`, `CheckoutFields`, `CheckoutQuote`, `CheckoutConfirmation`, and `CommerceAdapter.submitCheckout` retain the same signatures across tasks.
- Safety: every commit instruction is replaced by an explicit status report because the user has not authorized staging or commits.
- TDD: every behavior-changing task begins with a focused failing test and explicit RED/GREEN commands.
