# Catalog Filters Design

## Goal

Make the 100-item demo catalog meaningfully browsable without changing the approved Quiet Nature visual direction or introducing Shopify dependencies. Customers can narrow the catalog by category, price, skill level, project time, and material on desktop and mobile, share the resulting URL, clear individual or all filters, and recover from an empty result.

## Scope

### Included

- Category filters for Crochet, Embroidery, Painting, Clay Craft, and Bookbinding.
- Price bands derived from the current USD variant prices: under $40, $40–$59.99, and $60+.
- Skill filters for Beginner, Confident beginner, and Intermediate.
- Project-time filters derived from the lower bound of `projectHours`: up to 6 hours, 7–10 hours, and 11+ hours.
- Material filters derived from the current catalog, displayed as a stable curated list rather than 100 repeated values.
- Existing text search, beginner shortcut, and price sorting retained.
- URL-backed state for every filter, search query, and sort selection.
- Selected-filter chips, per-filter removal, Clear all, result count, and a useful no-results recovery action.
- A mobile filter drawer with an explicit result count and Apply action.
- Desktop and mobile visual QA at 1440×1000 and 390×844.

### Excluded

- Inventory, color, tools-included, and rating filters because the current demo model does not contain trustworthy inventory/tool metadata and its ratings are explicitly demo data.
- Shopify Storefront API, predictive search, real variants, or server-side product fetching.
- New product imagery, routes, dependencies, or broad CSS refactoring.
- Changes to the approved palette, typography, card composition, or adult-oriented art direction.

## Interaction Design

### Desktop

The existing search and sort row remains visually compact. A `Filters` control opens a restrained parchment-toned panel directly below the toolbar. The panel groups Category, Price, Skill level, Project time, and Material with native checkboxes. Multiple selections within a group use OR logic; different groups use AND logic.

Active filters appear as compact outlined chips between the toolbar and result count. Every chip has a clear accessible label and can remove itself. `Clear all` restores the unfiltered catalog while preserving no unrelated URL parameters.

### Mobile

Search remains full width. A prominent `Filters` button shows the active count and opens a right-side modal drawer. The drawer uses the existing cream/parchment surfaces, forest controls, Phosphor icons, square edges, and current typography. It contains the same filter groups, a Clear action, a close button, and a sticky `Show N kits` button. The drawer traps focus, closes with Escape or the backdrop, restores focus to its trigger, and prevents background scrolling.

Sort remains outside the drawer so it can be changed quickly. No horizontal overflow is permitted.

### Empty Results

The current empty state gains a summary of the active constraints and a `Clear all filters` button. Search-only empty states use the same recovery action. The page never silently removes filters.

## URL Contract

The catalog uses these query parameters:

- `q`: text search.
- `category`: comma-separated category slugs.
- `price`: comma-separated `under-40`, `40-60`, or `60-plus`.
- `level`: comma-separated `beginner`, `confident-beginner`, or `intermediate`.
- `time`: comma-separated `up-to-6`, `7-to-10`, or `11-plus`.
- `material`: comma-separated normalized material slugs.
- `sort`: omitted for featured; otherwise `price-low` or `price-high`.

Unknown values are ignored. Values are normalized into catalog order before writing so URLs remain deterministic. The existing `/shop?level=beginner` navigation continues to work.

## Architecture

- `src/lib/catalog-filters.ts` owns filter option definitions, parsing, serialization, project-time normalization, and pure product filtering/sorting.
- `src/lib/catalog-filters.test.ts` verifies parsing, deterministic serialization, OR-within/AND-across behavior, price boundaries, time boundaries, and invalid-value handling.
- `src/components/shop-grid.tsx` owns URL synchronization and composes the toolbar, active chips, desktop panel, mobile drawer, result count, and empty state.
- `src/app/globals.css` receives only scoped filter UI styles and responsive rules that follow existing tokens.

No global store is needed because the URL is the source of truth. UI changes update local derived state and use `history.replaceState` so filtering does not create an excessive browser-history entry for each checkbox.

## Data Flow

1. On mount, read supported query parameters from `window.location.search`.
2. Parse and normalize them into a typed `CatalogFilterState`.
3. Filter products through a pure function, then apply the selected sort.
4. When a control changes, normalize the next state and replace the current URL query.
5. Render active chips and result count from the same normalized state.
6. Listen for `popstate` so browser Back/Forward restores the matching controls and results.

## Accessibility

- Filter groups use `fieldset` and `legend`.
- Drawer uses dialog semantics, an accessible name, focus trapping, Escape handling, backdrop dismissal, focus restoration, and background scroll lock.
- Active chips include action-specific labels such as `Remove Crochet filter`.
- Result count uses a polite live region.
- All controls retain visible focus and at least the existing mobile target sizing.
- Motion remains optional and disabled under `prefers-reduced-motion`.

## Error Handling

- Unsupported or malformed query values are ignored rather than throwing.
- Missing product variants are treated as non-matches for price filters; current catalog invariants remain unchanged.
- If browser history APIs are unavailable during server rendering, the unfiltered catalog renders and hydration applies the URL state client-side.
- The mobile drawer never applies a hidden draft: checkbox changes update results immediately, while the sticky action communicates the current result count and closes the drawer.

## Testing and Acceptance

- Start with failing unit tests for filter parsing, serialization, filtering, and sorting.
- Add component tests for URL initialization, control changes, Clear all, empty recovery, and mobile drawer accessibility behavior.
- Run `npm test`, `npm run typecheck`, and `npm run build`.
- Use Playwright CLI to verify filtering, URL persistence, refresh restoration, Back/Forward behavior, empty recovery, and mobile drawer behavior.
- Capture and inspect 1440×1000 and 390×844 screenshots.
- Verify 0 horizontal overflow, 0 console errors, reduced-motion behavior, 100 unique Demo SKUs, and all existing demo disclosures.

## Success Criteria

- A shopper can reduce the catalog using every included filter family and combine families predictably.
- A copied filtered URL restores the same controls and results.
- `/shop?level=beginner` still initializes the Beginner filter.
- Mobile users can complete and clear filtering without clipped controls or horizontal overflow.
- No Shopify API, real-payment, real-review, or real-inventory claim is introduced.
- Existing tests, type checking, the 126-page static export, and the approved visual quality remain intact.
