# Catalog Filters Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Work inline in the existing checkout; do not create a worktree because the repository has no initial commit and all current files are user-owned uncommitted work.

**Goal:** Add URL-backed category, price, skill, project-time, and material filtering with active chips, empty recovery, and an accessible mobile drawer while preserving the approved Quiet Nature storefront.

**Architecture:** A pure `catalog-filters` module owns typed state, query parsing/serialization, option metadata, filtering, and sorting. `ShopGrid` reads that module, synchronizes normalized state with `window.history.replaceState`, and renders desktop/mobile controls; scoped CSS extends the existing design tokens without changing product cards or global visual direction.

**Tech Stack:** Next.js 15 App Router static export, React 19, strict TypeScript, Vitest 3, Testing Library, Phosphor Icons, existing global CSS.

## Global Constraints

- Preserve the existing project at `D:\codex-project\web8`; do not reinitialize it.
- Preserve every current uncommitted file and generated image. Never run `git reset --hard`, `git checkout --`, or destructive cleanup commands.
- Do not stage, commit, merge, or push unless the user explicitly authorizes it in the new conversation.
- Keep Forest `#24483A`, Parchment `#F3EEE4`, Dusky Lavender `#8C7A96`, Soft Moss `#A8B395`, Muted Apricot `#D99370`, Charcoal `#242624`, Cormorant Garamond, Manrope, and Phosphor Icons.
- Do not add dependencies, Shopify calls, routes, product assets, payment fields, real-review claims, inventory claims, or broad CSS refactors.
- Preserve 100 unique Demo SKUs, five categories with 20 items each, all Demo disclosures, reduced-motion handling, and static export.
- Multiple selections within one filter family use OR logic; different families use AND logic.
- URL parameters are `q`, `category`, `price`, `level`, `time`, `material`, and `sort`; unknown values are ignored and supported values serialize in deterministic option order.
- Verification requires `npm test`, `npm run typecheck`, `npm run build`, Playwright CLI flows, 1440×1000 and 390×844 screenshots, no horizontal overflow, and no console errors.

---

## File Map

- Create `src/lib/catalog-filters.ts`: types, option metadata, parsing, serialization, filtering, sorting, active-filter descriptions.
- Create `src/lib/catalog-filters.test.ts`: pure unit coverage for URL and catalog behavior.
- Create `src/components/shop-grid.test.tsx`: URL initialization, control updates, chips, clear actions, empty recovery, dialog behavior.
- Modify `src/components/shop-grid.tsx`: URL-backed state and complete responsive filter UI.
- Modify `src/app/globals.css`: only `.catalog-*` and related scoped responsive styles.
- Update `design-qa.md`: append the new filter-flow evidence after browser verification.

## Task 1: Pure Catalog Filter Engine

**Files:**
- Create: `src/lib/catalog-filters.test.ts`
- Create: `src/lib/catalog-filters.ts`

**Interfaces:**
- Consumes: `Product` and `CraftCategory` from `src/lib/types.ts`.
- Produces: `CatalogFilterState`, `FilterGroupKey`, `catalogFilterOptions`, `emptyCatalogFilterState`, `parseCatalogFilterState`, `serializeCatalogFilterState`, `filterAndSortProducts`, `countActiveFilters`, and `describeActiveFilters`.

- [ ] **Step 1: Write failing tests for parsing and deterministic serialization**

Create `src/lib/catalog-filters.test.ts` with these initial tests:

```ts
import { describe, expect, it } from "vitest";
import { catalog } from "./catalog";
import {
  emptyCatalogFilterState,
  filterAndSortProducts,
  parseCatalogFilterState,
  serializeCatalogFilterState,
} from "./catalog-filters";

describe("catalog filter query state", () => {
  it("parses supported values and ignores unknown values", () => {
    const state = parseCatalogFilterState(
      new URLSearchParams(
        "q=journal&category=bookbinding,unknown&price=60-plus&level=beginner&time=7-to-10&material=archival-paper&sort=price-high",
      ),
    );

    expect(state).toEqual({
      query: "journal",
      categories: ["bookbinding"],
      prices: ["60-plus"],
      levels: ["beginner"],
      times: ["7-to-10"],
      materials: ["archival-paper"],
      sort: "price-high",
    });
  });

  it("serializes values in stable catalog order and omits defaults", () => {
    const query = serializeCatalogFilterState({
      ...emptyCatalogFilterState,
      categories: ["bookbinding", "crochet"],
      prices: ["60-plus", "under-40"],
      levels: ["confident-beginner", "beginner"],
    });

    expect(query.toString()).toBe(
      "category=crochet%2Cbookbinding&price=under-40%2C60-plus&level=beginner%2Cconfident-beginner",
    );
  });
});

describe("catalog filtering", () => {
  it("uses OR within a family and AND between families", () => {
    const result = filterAndSortProducts(catalog, {
      ...emptyCatalogFilterState,
      categories: ["crochet", "bookbinding"],
      prices: ["under-40", "40-60"],
      levels: ["beginner"],
    });

    expect(result.length).toBeGreaterThan(0);
    expect(result.every((product) => ["crochet", "bookbinding"].includes(product.category))).toBe(true);
    expect(result.every((product) => product.variants[0].price.amount < 60)).toBe(true);
    expect(result.every((product) => product.skillLevel === "beginner")).toBe(true);
  });

  it("sorts a filtered result without mutating the catalog", () => {
    const originalFirst = catalog[0];
    const result = filterAndSortProducts(catalog, {
      ...emptyCatalogFilterState,
      categories: ["painting"],
      sort: "price-high",
    });

    expect(result[0].variants[0].price.amount).toBeGreaterThanOrEqual(
      result.at(-1)!.variants[0].price.amount,
    );
    expect(catalog[0]).toBe(originalFirst);
  });
});
```

- [ ] **Step 2: Run the focused test and confirm RED**

Run:

```powershell
npm test -- src/lib/catalog-filters.test.ts
```

Expected: FAIL because `./catalog-filters` does not exist.

- [ ] **Step 3: Implement typed options, query parsing, and serialization**

Create `src/lib/catalog-filters.ts`. Use these exact public types and option identifiers:

```ts
import type { CraftCategory, Product } from "./types";

export type PriceFilter = "under-40" | "40-60" | "60-plus";
export type TimeFilter = "up-to-6" | "7-to-10" | "11-plus";
export type SkillFilter = Product["skillLevel"];
export type CatalogSort = "featured" | "price-low" | "price-high";
export type FilterGroupKey = "categories" | "prices" | "levels" | "times" | "materials";

export interface CatalogFilterState {
  query: string;
  categories: CraftCategory[];
  prices: PriceFilter[];
  levels: SkillFilter[];
  times: TimeFilter[];
  materials: string[];
  sort: CatalogSort;
}

type FilterOption<T extends string> = { value: T; label: string };

const categoryOptions: FilterOption<CraftCategory>[] = [
  { value: "crochet", label: "Crochet" },
  { value: "embroidery", label: "Embroidery" },
  { value: "painting", label: "Painting" },
  { value: "clay", label: "Clay Craft" },
  { value: "bookbinding", label: "Bookbinding" },
];
const priceOptions: FilterOption<PriceFilter>[] = [
  { value: "under-40", label: "Under $40" },
  { value: "40-60", label: "$40–$59.99" },
  { value: "60-plus", label: "$60+" },
];
const levelOptions: FilterOption<SkillFilter>[] = [
  { value: "beginner", label: "Beginner" },
  { value: "confident-beginner", label: "Confident beginner" },
  { value: "intermediate", label: "Intermediate" },
];
const timeOptions: FilterOption<TimeFilter>[] = [
  { value: "up-to-6", label: "Up to 6 hours" },
  { value: "7-to-10", label: "7–10 hours" },
  { value: "11-plus", label: "11+ hours" },
];
const materialOptions: FilterOption<string>[] = [
  { value: "natural-cotton-yarn", label: "Natural cotton yarn" },
  { value: "linen-fabric", label: "Linen fabric" },
  { value: "artist-watercolor", label: "Artist watercolor" },
  { value: "air-dry-clay", label: "Air-dry clay" },
  { value: "archival-paper", label: "Archival paper" },
];

export const catalogFilterOptions = {
  categories: categoryOptions,
  prices: priceOptions,
  levels: levelOptions,
  times: timeOptions,
  materials: materialOptions,
} as const;

export const emptyCatalogFilterState: CatalogFilterState = {
  query: "",
  categories: [],
  prices: [],
  levels: [],
  times: [],
  materials: [],
  sort: "featured",
};

const readSupported = <T extends string>(raw: string | null, options: readonly FilterOption<T>[]): T[] => {
  const requested = new Set((raw ?? "").split(",").filter(Boolean));
  return options.map(({ value }) => value).filter((value) => requested.has(value));
};

export function parseCatalogFilterState(params: URLSearchParams): CatalogFilterState {
  const sort = params.get("sort");
  return {
    query: (params.get("q") ?? "").trim(),
    categories: readSupported(params.get("category"), categoryOptions),
    prices: readSupported(params.get("price"), priceOptions),
    levels: readSupported(params.get("level"), levelOptions),
    times: readSupported(params.get("time"), timeOptions),
    materials: readSupported(params.get("material"), materialOptions),
    sort: sort === "price-low" || sort === "price-high" ? sort : "featured",
  };
}

export function serializeCatalogFilterState(state: CatalogFilterState): URLSearchParams {
  const params = new URLSearchParams();
  if (state.query.trim()) params.set("q", state.query.trim());
  if (state.categories.length) params.set("category", state.categories.join(","));
  if (state.prices.length) params.set("price", state.prices.join(","));
  if (state.levels.length) params.set("level", state.levels.join(","));
  if (state.times.length) params.set("time", state.times.join(","));
  if (state.materials.length) params.set("material", state.materials.join(","));
  if (state.sort !== "featured") params.set("sort", state.sort);
  return params;
}
```

- [ ] **Step 4: Implement pure filtering, sorting, counts, and descriptions**

Append these public helpers to `src/lib/catalog-filters.ts`:

```ts
const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const lowerProjectHours = (value: string) => Number.parseInt(value.match(/\d+/)?.[0] ?? "0", 10);

const matchesPrice = (price: number, filter: PriceFilter) =>
  filter === "under-40" ? price < 40 : filter === "40-60" ? price >= 40 && price < 60 : price >= 60;
const matchesTime = (hours: number, filter: TimeFilter) =>
  filter === "up-to-6" ? hours <= 6 : filter === "7-to-10" ? hours >= 7 && hours <= 10 : hours >= 11;

export function filterAndSortProducts(products: Product[], state: CatalogFilterState): Product[] {
  const query = state.query.toLowerCase();
  const result = products.filter((product) => {
    const price = product.variants[0]?.price.amount;
    const materialSlugs = product.materials.map(slugify);
    return (
      (!query || `${product.title} ${product.description} ${product.categoryLabel}`.toLowerCase().includes(query)) &&
      (!state.categories.length || state.categories.includes(product.category)) &&
      (!state.prices.length || (price !== undefined && state.prices.some((filter) => matchesPrice(price, filter)))) &&
      (!state.levels.length || state.levels.includes(product.skillLevel)) &&
      (!state.times.length || state.times.some((filter) => matchesTime(lowerProjectHours(product.projectHours), filter))) &&
      (!state.materials.length || state.materials.some((material) => materialSlugs.includes(material)))
    );
  });
  if (state.sort === "price-low") return [...result].sort((a, b) => a.variants[0].price.amount - b.variants[0].price.amount);
  if (state.sort === "price-high") return [...result].sort((a, b) => b.variants[0].price.amount - a.variants[0].price.amount);
  return result;
}

export function countActiveFilters(state: CatalogFilterState): number {
  return state.categories.length + state.prices.length + state.levels.length + state.times.length + state.materials.length;
}

export function describeActiveFilters(state: CatalogFilterState) {
  return (Object.keys(catalogFilterOptions) as FilterGroupKey[]).flatMap((group) =>
    catalogFilterOptions[group]
      .filter((option) => (state[group] as string[]).includes(option.value))
      .map((option) => ({ group, value: option.value, label: option.label })),
  );
}
```

- [ ] **Step 5: Run the focused test and confirm GREEN**

Run:

```powershell
npm test -- src/lib/catalog-filters.test.ts
```

Expected: all tests in `catalog-filters.test.ts` pass.

- [ ] **Step 6: Add boundary assertions before moving on**

Extend the same test file with exact assertions for `$39.99`, `$40`, `$59.99`, `$60`, lower project-hour values `6`, `7`, `10`, and `11`; use small `Product` fixtures created by copying `catalog[0]` and replacing `variants[0].price.amount` or `projectHours`. Run the focused test again and require GREEN.

- [ ] **Step 7: Commit only if the user authorizes commits**

If explicit authorization exists in the new conversation:

```powershell
git add src/lib/catalog-filters.ts src/lib/catalog-filters.test.ts
git commit -m "feat: add catalog filter engine"
```

Otherwise leave the files unstaged and record this task as complete without committing.

## Task 2: URL Synchronization and Desktop Filter UI

**Files:**
- Create: `src/components/shop-grid.test.tsx`
- Modify: `src/components/shop-grid.tsx`

**Interfaces:**
- Consumes: all Task 1 exports; `ProductCard`; `Product[]` props.
- Produces: a URL-backed `ShopGrid` with search, sort, filter panel, active chips, result live region, and clear recovery.

- [ ] **Step 1: Write failing component tests**

Create `src/components/shop-grid.test.tsx` with Testing Library and `fireEvent`. Mock `ProductCard` to keep the DOM small:

```tsx
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { catalog } from "@/lib/catalog";
import { ShopGrid } from "./shop-grid";

vi.mock("./product-card", () => ({
  ProductCard: ({ product }: { product: { title: string } }) => <article>{product.title}</article>,
}));

describe("ShopGrid catalog filters", () => {
  beforeEach(() => window.history.replaceState({}, "", "/shop"));

  it("restores supported filters from the URL", () => {
    window.history.replaceState({}, "", "/shop?category=bookbinding&level=beginner");
    render(<ShopGrid products={catalog} />);
    expect(screen.getByRole("checkbox", { name: "Bookbinding" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Beginner" })).toBeChecked();
    expect(screen.getByText(/kits$/i)).toBeInTheDocument();
  });

  it("updates results, chips, and the URL", () => {
    render(<ShopGrid products={catalog} />);
    fireEvent.click(screen.getByRole("button", { name: /^filters/i }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Bookbinding" }));
    expect(screen.getByRole("button", { name: "Remove Bookbinding filter" })).toBeInTheDocument();
    expect(window.location.search).toBe("?category=bookbinding");
    expect(screen.queryByText("Soft Sage Coasters Kit")).not.toBeInTheDocument();
  });

  it("clears all filters from the empty state", () => {
    render(<ShopGrid products={catalog} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Search this collection" }), {
      target: { value: "no-product-has-this-name" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Clear all filters" }));
    expect(window.location.search).toBe("");
    expect(screen.getByText("100 thoughtfully curated kits")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the component test and confirm RED**

Run:

```powershell
npm test -- src/components/shop-grid.test.tsx
```

Expected: FAIL because the new Filters control, URL restoration, chips, and recovery button do not exist.

- [ ] **Step 3: Replace local query/sort state with one typed URL-backed state**

In `src/components/shop-grid.tsx`:

```tsx
const [filters, setFilters] = useState<CatalogFilterState>(emptyCatalogFilterState);
const [filtersOpen, setFiltersOpen] = useState(false);
const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

useEffect(() => {
  const syncFromLocation = () => setFilters(parseCatalogFilterState(new URLSearchParams(window.location.search)));
  syncFromLocation();
  window.addEventListener("popstate", syncFromLocation);
  return () => window.removeEventListener("popstate", syncFromLocation);
}, []);

const updateFilters = (next: CatalogFilterState) => {
  setFilters(next);
  const query = serializeCatalogFilterState(next).toString();
  window.history.replaceState({}, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
};

const visible = useMemo(() => filterAndSortProducts(products, filters), [products, filters]);
const activeFilters = describeActiveFilters(filters);
const activeCount = countActiveFilters(filters);
```

Use a generic toggle that preserves option order by reparsing the serialized next state:

```tsx
const toggleFilter = (group: FilterGroupKey, value: string) => {
  const current = filters[group] as string[];
  const rawNext = {
    ...filters,
    [group]: current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
  } as CatalogFilterState;
  updateFilters(parseCatalogFilterState(serializeCatalogFilterState(rawNext)));
};
```

- [ ] **Step 4: Add reusable filter groups and desktop controls**

Inside `shop-grid.tsx`, define `FilterGroups` in the same file so no extra component file is introduced:

```tsx
function FilterGroups({ filters, onToggle }: {
  filters: CatalogFilterState;
  onToggle: (group: FilterGroupKey, value: string) => void;
}) {
  const labels: Record<FilterGroupKey, string> = {
    categories: "Category",
    prices: "Price",
    levels: "Skill level",
    times: "Project time",
    materials: "Material",
  };
  return <div className="catalog-filter-groups">
    {(Object.keys(catalogFilterOptions) as FilterGroupKey[]).map((group) => <fieldset key={group}>
      <legend>{labels[group]}</legend>
      {catalogFilterOptions[group].map((option) => <label key={option.value}>
        <input
          type="checkbox"
          checked={(filters[group] as string[]).includes(option.value)}
          onChange={() => onToggle(group, option.value)}
        />
        <span>{option.label}</span>
      </label>)}
    </fieldset>)}
  </div>;
}
```

Replace the old Beginner-only checkbox with a Filters button and render:

```tsx
<button className="catalog-filter-trigger" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}>
  <Funnel /> Filters{activeCount ? ` (${activeCount})` : ""}
</button>
{filtersOpen && <div className="catalog-filter-panel"><FilterGroups filters={filters} onToggle={toggleFilter} /></div>}
```

Keep the existing search and sort controls but bind them to `filters.query` and `filters.sort`. Render `activeFilters` as buttons labeled `Remove ${label} filter`, plus a `Clear all` button. Set the result count to `aria-live="polite"`.

- [ ] **Step 5: Implement deterministic clearing and empty recovery**

Use one clearing function everywhere:

```tsx
const clearAll = () => updateFilters(emptyCatalogFilterState);
```

The empty state must contain:

```tsx
<div className="no-results">
  <h2>No kits found</h2>
  <p>Try a broader search or clear the selected filters.</p>
  <button className="button" onClick={clearAll}>Clear all filters</button>
</div>
```

- [ ] **Step 6: Run component and pure tests and confirm GREEN**

Run:

```powershell
npm test -- src/lib/catalog-filters.test.ts src/components/shop-grid.test.tsx
```

Expected: both test files pass.

- [ ] **Step 7: Commit only if authorized**

If explicit authorization exists:

```powershell
git add src/components/shop-grid.tsx src/components/shop-grid.test.tsx
git commit -m "feat: add URL-backed catalog filters"
```

Otherwise leave changes unstaged.

## Task 3: Accessible Mobile Filter Drawer and Scoped Styling

**Files:**
- Modify: `src/components/shop-grid.test.tsx`
- Modify: `src/components/shop-grid.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: Task 2 `filters`, `toggleFilter`, `clearAll`, `visible`, and trigger refs.
- Produces: modal drawer behavior with focus containment, Escape/backdrop close, focus restoration, body scroll lock, and responsive presentation.

- [ ] **Step 1: Add failing drawer behavior tests**

Add tests that open `Filters`, assert `role="dialog"` and `aria-label="Filter kits"`, press Escape, and verify focus returns to the trigger. Add a second test that clicks `Show 20 kits` after selecting Bookbinding and verifies the dialog closes while the filter remains checked.

Use `fireEvent.keyDown(document, { key: "Escape" })` and `expect(trigger).toHaveFocus()`; do not add `user-event`.

- [ ] **Step 2: Run the focused component test and confirm RED**

```powershell
npm test -- src/components/shop-grid.test.tsx
```

Expected: FAIL because no dialog or focus restoration exists.

- [ ] **Step 3: Implement dialog lifecycle**

Add `useRef` references for the mobile trigger and drawer. When open, store the previous body overflow, focus the close button, listen for Escape and Tab, then restore body overflow and trigger focus during cleanup. Query focusable elements with:

```ts
const focusableSelector = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';
```

Render a backdrop button with `aria-label="Close filters"`, a dialog with `role="dialog"`, `aria-modal="true"`, and `aria-label="Filter kits"`, a close button using Phosphor `X`, the shared `FilterGroups`, Clear, and:

```tsx
<button className="button catalog-filter-apply" onClick={() => setMobileFiltersOpen(false)}>
  Show {visible.length} {visible.length === 1 ? "kit" : "kits"}
</button>
```

- [ ] **Step 4: Add scoped styles only**

Append styles under a `/* Catalog filters */` comment. Required selectors:

```css
.catalog-filter-trigger{}
.catalog-filter-panel{}
.catalog-filter-groups{}
.catalog-filter-chips{}
.catalog-filter-chip{}
.catalog-filter-clear{}
.catalog-filter-mobile-trigger{}
.catalog-filter-backdrop{}
.catalog-filter-drawer{}
.catalog-filter-drawer-header{}
.catalog-filter-drawer-actions{}
.catalog-filter-apply{}
```

Desktop panel requirements: parchment background, one-pixel token-consistent borders, five-column group grid, no decorative radius, compact Manrope labels, native checkbox accent `var(--forest)`.

Mobile requirements inside `@media(max-width:640px)`: hide desktop panel trigger, show mobile trigger, drawer fixed to the right with `width:min(360px,92vw)`, full viewport height, scrollable group body, sticky actions, 44px minimum controls, and toolbar layout that keeps search full width and sort/filter on the second row. Reuse `var(--cream)`, `var(--parchment)`, and `var(--forest)`; do not introduce gradients, glass effects, SVG, emoji, or new imagery.

- [ ] **Step 5: Run tests and type checking**

```powershell
npm test -- src/components/shop-grid.test.tsx src/lib/catalog-filters.test.ts
npm run typecheck
```

Expected: tests pass and TypeScript exits 0.

- [ ] **Step 6: Commit only if authorized**

If explicit authorization exists:

```powershell
git add src/components/shop-grid.tsx src/components/shop-grid.test.tsx src/app/globals.css
git commit -m "feat: add accessible mobile filter drawer"
```

Otherwise leave changes unstaged.

## Task 4: Browser QA, Regression Verification, and Evidence Update

**Files:**
- Modify: `design-qa.md`
- Create through Playwright: `output/playwright/catalog-filters-desktop-1440x1000.png`
- Create through Playwright: `output/playwright/catalog-filters-mobile-390x844.png`

**Interfaces:**
- Consumes: complete Tasks 1–3 feature.
- Produces: inspected browser evidence and a verified delivery record.

- [ ] **Step 1: Run the complete automated baseline**

```powershell
npm test
npm run typecheck
npm run build
```

Expected: every test passes, type checking exits 0, build exits 0, and static export reports 126 pages unless a documented Next.js output-only change explains a different count.

- [ ] **Step 2: Start the existing development server without reinstalling dependencies**

```powershell
npm run dev
```

Wait for `Ready`, then use the previously authorized Playwright CLI against `http://127.0.0.1:3000/shop`.

- [ ] **Step 3: Verify the desktop flow at 1440×1000**

Using fresh Playwright snapshots before element refs:

1. Open `/shop` and resize to `1440 1000`.
2. Open Filters.
3. Select Bookbinding, `$40–$59.99`, Beginner, and `Up to 6 hours`.
4. Confirm every selected chip appears and the URL contains normalized parameters.
5. Reload and confirm the same controls/results restore.
6. Remove one chip and confirm the URL/result count update.
7. Force an empty result with search text, use Clear all filters, and confirm 100 results return.
8. Evaluate `document.documentElement.scrollWidth > window.innerWidth` and require `false`.
9. Check console output and require 0 errors.
10. Capture `output/playwright/catalog-filters-desktop-1440x1000.png` with animations disabled, then inspect the saved file with the image viewer before accepting it.

- [ ] **Step 4: Verify the mobile flow at 390×844**

1. Resize to `390 844`, reload `/shop`, and scroll to top.
2. Open the filter drawer and confirm dialog semantics in the snapshot.
3. Select Bookbinding and Beginner.
4. Confirm the sticky action announces the current result count and closes the drawer.
5. Reopen, close with Escape, and confirm focus restoration.
6. Reopen, close from the backdrop, and confirm background interaction is restored.
7. Require no horizontal overflow and 0 console errors.
8. Capture `output/playwright/catalog-filters-mobile-390x844.png` with animations disabled, then inspect the saved file before accepting it.

- [ ] **Step 5: Verify browser history and reduced motion**

Because filter changes use `replaceState`, navigate from `/` to a filtered `/shop` URL, then use Back and Forward to confirm route-level history behaves normally and `popstate` restores filter state. Emulate `prefers-reduced-motion: reduce` and confirm drawer/panel transitions do not animate.

- [ ] **Step 6: Update the QA record**

Append a dated `Catalog filters` section to `design-qa.md` containing:

- Both accepted screenshot paths.
- Viewports and exact filter state shown.
- URL restoration, chips, clear recovery, mobile dialog, Escape/focus restoration, overflow, reduced-motion, and console results.
- A clear limit that Shopify inventory, real variants, real reviews, and backend search remain untested because they are outside this local feature.

- [ ] **Step 7: Re-run final verification after the QA note**

```powershell
npm test
npm run typecheck
npm run build
git status --short
```

Expected: all checks pass; only intended new/modified files plus pre-existing user-owned untracked files appear; no commit occurs without explicit authorization.

- [ ] **Step 8: Commit only if authorized**

If explicit authorization exists:

```powershell
git add design-qa.md output/playwright/catalog-filters-desktop-1440x1000.png output/playwright/catalog-filters-mobile-390x844.png
git commit -m "test: verify catalog filter experience"
```

Otherwise leave evidence unstaged and hand off the exact status.

## Plan Self-Review Result

- Spec coverage: category, price, skill, time, materials, URL state, deterministic normalization, chips, clear actions, empty recovery, mobile dialog, accessibility, browser QA, and full regression checks are covered.
- Scope: one independently testable frontend feature; no Shopify or unrelated redesign work is included.
- Type consistency: the same `CatalogFilterState`, `FilterGroupKey`, and option identifiers are used in every task.
- Git constraint: every commit step is conditional on explicit user authorization.
