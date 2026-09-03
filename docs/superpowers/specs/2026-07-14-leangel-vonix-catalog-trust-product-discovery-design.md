# LEANGEL VONIX Catalog Trust and Product Discovery Design

Date: July 14, 2026

Status: Approved

## Goal

Add three narrow capabilities without changing the approved Workshop Ledger product-page hierarchy or any canonical commerce boundary:

1. an internal, read-only catalog rights and content audit;
2. an accessible enlargement dialog for the one canonical product image;
3. deterministic same-category discovery using the existing product-card component.

The work remains frontend-only. It does not authorize commercial publication or add payment, order, inventory, email, carrier, fulfillment, analytics, personalization, or another external service.

## Audit Evidence and Selected Direction

Fresh current-state captures were inspected at desktop and mobile sizes:

- `.superpowers/sdd/catalog-trust-product-discovery-audit/01-current-product-desktop.png`
- `.superpowers/sdd/catalog-trust-product-discovery-audit/02-current-product-mobile.png`

The existing title band, canonical image, purchase ledger, source-backed narrative, disclosure rows, responsive purchase-summary-first order, and footer remain healthy and unchanged.

The current experience has two scoped gaps:

- the canonical image has no discoverable enlargement action;
- the product journey ends after the Workshop Ledger with no source-grounded continuation.

The first visual proposal was rejected because four cards were compressed into a narrow comparison panel, image assets did not load, and card baselines appeared inconsistent. The approved revision uses real assets and places discovery at full content width after the complete Workshop Ledger.

## Selected Visual Contract

### Product media

- Keep the existing canonical image, intrinsic aspect ratio, neutral stage, and product/ledger proportions.
- Add one understated image trigger over the lower-right corner of the canonical image.
- The trigger uses the installed Phosphor `ArrowsOut` icon and the English accessible name `View larger image`.
- The target is at least 44 by 44 CSS pixels, visibly keyboard-focusable, and visually secondary to `Add to cart`.
- Do not add thumbnails, alternate images, zoom controls, gallery navigation, captions not already present in `imageAlt`, or a second purchase action.

### Image dialog

- Open a full-viewport modal named `Larger product image`.
- Reuse the exact canonical image source and alternative text.
- Display the image with `object-fit: contain`; never crop or stretch it.
- Include only a backdrop, a Phosphor `X` close button, and an optional short caption copied from existing `imageAlt`.
- Opening moves focus into the dialog, traps Tab and Shift+Tab, locks document scrolling, and leaves commerce state untouched.
- Close button, Escape, and backdrop dismissal restore focus to the trigger and restore the prior scroll-lock state.
- Reduced-motion mode disables dialog transitions and animations.

### Same-category discovery

- Render `More in {product.categoryLabel}` after the complete `.product-workshop`, separated by a generous editorial break.
- Use exactly four existing `ProductCard` components; do not recreate card markup or commerce logic.
- The section uses the full approved content width rather than the narrower ledger column.
- Desktop uses four aligned columns with 30-pixel gaps.
- Tablet uses two columns.
- At 390 pixels, use one column to preserve readable titles and calm spacing. This is an intentional result of the approved audit, even though the main shop grid retains its denser mobile presentation.
- Cards share the existing equal-height image/title/purchase alignment. Titles remain complete and are not truncated.
- Do not add a carousel, horizontal scrolling, popularity, ratings, personalization, `Recommended for you`, stock counts, sale claims, or recommendation scoring.

## Architecture

### Internal catalog audit

Create an initially empty internal permission ledger at `config/catalog-permissions.json` and a read-only Node audit at `scripts/catalog-audit.mjs`.

The audit consumes `src/data/real-catalog.json` plus the permission ledger and deterministically reports:

- pending rights;
- truncated copy;
- missing descriptions;
- missing verified materials;
- missing verified included items;
- missing skill levels;
- missing project times;
- invalid permission records.

Publication readiness requires one valid record for every product handle with all three scopes (`copy`, `image`, and `commercial-publication`), plus non-empty evidence reference and reviewer fields and a valid ISO review date.

The ledger and audit results are internal-only. No module under `src/app`, `src/components`, or another visitor runtime boundary may import or expose permission records, evidence references, reviewers, or audit state.

Default audit mode reports blockers and exits successfully. Publication mode exits nonzero while any blocker remains. Neither mode writes catalog, evidence, or image files.

### Product media viewer

Create a focused client component that accepts only:

- `src`;
- `alt`;
- `width`;
- `height`;
- `priority`.

The component owns dialog open/close, focus, and scroll-lock state only. `ProductDetail` continues to own selected variant, price, availability, SKU, and add-to-cart behavior.

The viewer follows the established cart-drawer focus and scroll-lock pattern. It does not add a modal dependency.

### Product discovery

Create a pure selector `getRelatedProducts(product, limit = 4)` over the effective public catalog.

The selector:

1. filters to the same canonical category;
2. excludes the current handle;
3. partitions products into purchasable and unavailable groups;
4. preserves effective catalog order within each group;
5. concatenates purchasable products before truthful unavailable products;
6. returns at most `limit` unique canonical product objects without mutation;
7. returns an empty list for a non-positive limit.

The product route resolves the related products server-side and passes only `categoryLabel` and the selected product objects to a presentational `RelatedProducts` component. The full catalog is not imported into a new client component.

## Canonical Data and Commerce Boundaries

- `src/data/real-catalog.json`, `data/scraped/license-audit.json`, source URLs, and `public/images` remain unchanged.
- Effective merchant price overrides remain the only approved price projection.
- Variant IDs, SKUs, selected options, prices, currencies, images, and availability come only from the effective canonical catalog.
- Unavailable products remain visible and non-purchasable.
- Existing `ProductCard` owns price, availability, canonical links, and Quick add behavior.
- Cart and checkout continue to reconcile canonical identity and remain browser-local.
- Opening or closing the image dialog cannot change selected variant, price, availability, SKU, or cart payload.

## Content and Trust Boundaries

- Visitor output remains English-only and branded `LEANGEL VONIX`; legal identity remains `LEANGEL VONIX INC` where required.
- Merchant facts remain centralized in `src/config/merchant.ts`.
- Support email and support hours remain absent.
- The exact four footer groups and all policy/service routes remain unchanged.
- Missing product facts are omitted, never inferred.
- Discovery copy describes category membership only. It makes no popularity, quality, personalization, stock, or behavioral claim.
- Catalog rights remain `scraped-pending-license` until documentary commercial-use permission is recorded.
- Legal and operational review remain launch blockers even after the technical audit exists.

## Responsive and Accessibility Requirements

- No horizontal overflow at desktop, tablet, 390-pixel mobile, or 200%-equivalent layout width.
- The image trigger and close button meet the established minimum target size and focus-visible treatment.
- Dialog reading order is close control, canonical image, then optional existing caption.
- The dialog has `role="dialog"`, `aria-modal="true"`, and the accessible name `Larger product image`.
- Background content is not keyboard-reachable while the dialog is open.
- Focus restoration and body scroll restoration work after every supported close path.
- The discovery section has a semantic accessible label and logical DOM order.
- Reduced-motion mode removes modal transitions and preserves all functionality.

## Error and Edge Handling

- If an image cannot load, the existing alternative text remains available; no substitute product asset is invented.
- A product with no related same-category items renders no empty discovery section.
- Fewer than four eligible related items renders the truthful available count without duplication or cross-category filling.
- A non-positive discovery limit returns no items.
- Invalid or incomplete permission records remain blockers and never partially approve a product.
- Missing permission records mean pending; they are never treated as approval.

## Testing and Verification

Every behavior change follows strict RED/GREEN testing.

### Internal audit

- Synthetic fixture tests cover pending rights, truncated copy, missing facts, complete three-scope permission, incomplete permission, invalid records, deterministic output, and publication readiness.
- The normal audit exits zero and reports the measured catalog state.
- Publication mode intentionally exits nonzero until permissions are documented.

### Media viewer

- Component tests cover canonical source/dimensions/alt, open and close paths, dialog naming, focus entry/trap/restoration, scroll lock, backdrop behavior, reduced-motion styling, and absence of invented gallery or purchase controls.
- Product-detail integration tests prove dialog actions do not alter variant, SKU, price, availability, or add-to-cart payload.

### Discovery

- Pure tests cover category filtering, current-product exclusion, uniqueness, limit handling, canonical-order stability, purchasable-first grouping, unavailable fill, and immutability.
- Component tests prove the approved heading, use of exactly four existing cards when available, canonical links/actions, and absence of recommendation claims.

### Final gates

- full unit/component suite;
- TypeScript typecheck;
- static build with 126/126 pages unless an intentional route change is documented;
- production Playwright journey at desktop and 390-pixel mobile;
- keyboard, focus, scroll lock, reduced motion, responsive overflow, failed-image, console-error, and canonical cart assertions;
- fresh screenshot capture and original-resolution inspection;
- normal catalog audit success;
- intentional publication-audit failure;
- `git diff --check`;
- no diff in raw catalog, scraped evidence, or public images;
- independent whole-range review with no remaining Critical, Important, or Minor findings.

## Authorization and Handoff Boundary

No staging, commit, reset, clean, merge, push, pull request, deployment, or external-service action is authorized. The preserved untracked `.playwright-cli/` and `test-results/` directories remain present.

Completion may be reported only as a verified local frontend implementation. The storefront must not be described as commercially launch-ready while `scraped-pending-license`, permission, legal, or operational blockers remain.
