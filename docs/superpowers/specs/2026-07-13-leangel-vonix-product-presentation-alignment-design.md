# LEANGEL VONIX Product Presentation Alignment Design

## Goal

Refine the LEANGEL VONIX collection cards and product-detail layout so product rows align, verified prices read clearly, free products no longer look like missing data, and unavailable products remain informative without appearing broken.

The change preserves the approved mature botanical visual system and the canonical catalog boundary. It does not create or modify catalog prices, SKUs, variants, selected options, availability, materials, claims, or images.

## Approved Direction

Use the selected **Editorial Grid** direction.

- Preserve the cream and parchment page surfaces, forest accents, charcoal text, Cormorant Garamond display typography, Manrope interface typography, tactile product photography, square collection crops, and restrained motion.
- Make collection cards behave as equal-height information grids within each visual row.
- Separate price from availability so a verified price can remain visible even when the associated variant is unavailable.
- Treat a canonical zero amount as `Free`, not `$0.00` and not a missing-price error.
- Treat source unavailability as `Currently unavailable`, not a generic error and not a disabled primary purchase button.
- Keep SKU details on product-detail pages and cart identity surfaces; do not add SKU noise to collection cards.
- Keep meaningful variant controls conditional on canonical catalog data. The current public catalog has no meaningful option groups, so production detail pages continue to show no option selector.

## Catalog Facts and Limits

The canonical public projection currently contains 100 products and 100 variants:

- 85 products have a source-available variant.
- 15 products have no source-available variant.
- 15 variants have a verified numeric amount of `0`.
- 9 zero-amount variants are source-available.
- No product has more than one canonical variant.
- No product has a meaningful canonical selected-option group.

These facts describe the current imported catalog; they are not promises of live inventory. Raw data and sourcing evidence remain unchanged and retain the `scraped-pending-license` publication blocker.

## Price and Availability Presentation

Price and availability are related but independent presentation fields.

### Price label

Create one visitor-safe price formatter used by cards and product details:

- A structurally valid finite amount greater than zero renders with `Intl.NumberFormat` in the canonical currency.
- A structurally valid amount equal to zero renders `Free`.
- A malformed or missing price renders no price label.
- Currency is never converted or inferred.

`Free` describes the verified zero amount only. The UI must not add `pattern`, `download`, `digital`, or another product format unless a future canonical field verifies that format.

### Availability label

- A purchasable canonical variant renders its price and existing purchase action.
- A structurally valid but unavailable canonical variant may still render its verified price, followed by `Currently unavailable`.
- A malformed variant renders `Currently unavailable` without a price.
- Unavailable products never render Quick add or an enabled Add to cart control.
- The UI does not show stock counts, backorder language, restock promises, notify-me controls, or live-inventory claims.

### Accessible state

Price and availability must be separate text nodes so assistive technology receives both facts. Unavailability must not rely only on a disabled control, color, an image badge, or opacity.

## Collection Card Design

### Structure

Each card uses the following stable sequence:

1. Product image and optional visual availability label.
2. Category and existing verified secondary metadata.
3. Full linked product title.
4. Price and availability block.
5. Existing Quick add behavior only when the canonical variant is purchasable.

The title remains complete in the document; it is not replaced with an ellipsis that hides the product identity. Card layout uses CSS grid/subgrid or an equivalent row-aware technique so image, metadata, title, and price/status baselines align within each rendered row without fixed card heights that clip content.

### Visual hierarchy

- Category metadata stays small, uppercase, and muted.
- Product titles retain the display serif but use a consistent line height.
- Price uses compact Manrope with stronger weight.
- `Free` uses the same price prominence as a paid amount.
- `Currently unavailable` uses a quieter secondary line or restrained image label rather than the visual weight of a purchase button.
- Hairline dividers and spacing create structure; do not add shadows, generic gradients, glass effects, or excessive rounding.

### Interaction

- The image and title remain links to the product detail route.
- Quick add remains available only for a canonical purchasable variant.
- Hover treatment must have an equivalent keyboard-focus treatment.
- Touch layouts do not depend on hover to expose the only purchase action.
- Existing URL filtering, sorting, batching, currency selection, and unavailable-product visibility remain unchanged.

## Product Detail Design

### Page rhythm

- Reduce excessive empty space above the product composition while preserving the breadcrumb and header separation.
- Align the top of the image stage and information column.
- Keep the image in a quiet neutral stage with its intrinsic aspect ratio and no invented alternate gallery images.
- Use a balanced desktop split close to the existing image-forward proportion; collapse to a single column on narrow screens.

### Information order

The information column renders in this order:

1. Category and any verified skill label.
2. Product title.
3. Price.
4. Availability state.
5. Canonical SKU as a subdued `Product reference` field.
6. Source-backed tagline or description already present in the public product projection.
7. Verified facts such as skill level or project time, when present.
8. Canonical variant controls, only when meaningful verified variants exist.
9. Purchase action or a non-interactive unavailable panel.
10. Included-items and materials disclosures, only when verified values exist.

SKU remains the exact canonical variant SKU. The visitor label changes from the terse `SKU` treatment to `Product reference` for clarity; cart and checkout continue to preserve and revalidate the canonical SKU.

### Purchase state

- A paid purchasable product uses `Add to cart · {formatted price}`.
- A zero-amount purchasable product uses `Add to cart · Free`.
- An unavailable product has no disabled forest primary button. It renders a bordered or muted information row reading `Currently unavailable`.
- The page makes no restock, inventory, delivery, payment, email, order, shipping, or fulfillment claim.

### Variants

The existing verified-variant behavior remains authoritative:

- No selector appears for one default variant with no meaningful selected options.
- Future selectors use only canonical option names, values, variant IDs, SKUs, prices, currencies, and availability.
- Selecting a canonical variant updates the displayed price, availability, product reference, and cart payload.
- Unavailable canonical combinations remain visible and disabled when meaningful variants exist.

## Responsive Behavior

- Desktop collection remains four columns on the Shop page.
- Tablet and mobile retain the established three-column and two-column breakpoints unless measured QA proves a narrower adjustment is required.
- Card row alignment may reset naturally at each responsive row.
- Mobile titles remain complete and price/status text wraps without horizontal overflow.
- Product detail becomes image first, information second, with no sticky element that obscures content.
- Interactive targets remain at least 44 CSS pixels where controls are dense.
- Reduced-motion rules continue to remove non-essential transitions.

## Data Flow

1. `src/data/real-catalog.json` remains the unmodified canonical evidence source.
2. `src/lib/catalog.ts` loads and validates raw records.
3. `src/lib/catalog-public.ts` provides structural-validity, purchasability, currency selection, verified option groups, and the new shared presentation label.
4. `ShopGrid` passes the selected-currency canonical variant to `ProductCard`.
5. `ProductCard` and `ProductDetail` render the same price and availability semantics.
6. `useCartStore.addProduct` continues to resolve the canonical variant and SKU rather than trusting presentation fields.
7. Checkout continues to reconcile every line against the current catalog before browser-local confirmation.

## Error Handling

- Zero is handled as a valid verified amount, not a falsy missing value.
- `NaN`, infinity, a negative amount, an invalid currency code, a missing variant ID, or a missing SKU never renders as a purchasable offer.
- A structurally valid unavailable variant can provide display-only verified price and SKU context but cannot enter the cart.
- Missing optional product facts omit their rows without leaving blank labels or placeholder spacing.
- Image loading behavior and accessible alternatives remain unchanged; no substitute image is invented.

## Testing Strategy

Strict TDD applies to behavior changes.

### Unit tests

- Verify positive canonical amounts format in their own currency.
- Verify a canonical zero amount renders `Free`.
- Verify invalid or missing amounts do not render a price label.
- Verify unavailable structurally valid variants retain displayable price context but remain non-purchasable.
- Preserve canonical variant, SKU, and currency reconciliation tests.

### Component tests

- ProductCard renders `Free` rather than `$0.00` for a purchasable zero-amount variant.
- ProductCard renders verified price plus `Currently unavailable` for an unavailable priced variant and exposes no Quick add.
- ProductCard renders `Currently unavailable` without a price for a malformed variant.
- ProductDetail renders price, availability, and canonical `Product reference` in the approved order.
- ProductDetail replaces the disabled unavailable primary button with non-interactive status text.
- A zero-amount purchasable detail page renders `Add to cart · Free` and adds the exact canonical variant.
- Existing synthetic meaningful-variant tests continue to prove selection, price/SKU updates, unavailable choices, and canonical cart state.

### Browser and visual QA

- Compare the same Shop and product-detail routes before and after at 1440×1000 and 390×844.
- Confirm card rows align across short, long, free, paid, and unavailable products.
- Confirm zero-amount products read `Free`, never `$0.00`.
- Confirm unavailable products cannot be added.
- Confirm full product titles, prices, statuses, and Product reference text remain readable at desktop, mobile, and 200% zoom.
- Confirm keyboard focus, hover parity, reduced motion, no horizontal overflow, valid images, and zero console/page errors.
- Run the complete production Playwright suite against a fresh static export.

## Non-Goals

- Editing `src/data/real-catalog.json`, scraped source ledgers, raw images, or sourcing evidence.
- Looking up or scraping replacement prices, availability, SKUs, materials, variants, or images.
- Converting currencies.
- Adding filters, routes, product types, wishlists, ratings, reviews, stock counts, restock subscriptions, recommendations, or external services.
- Changing cart, checkout, or confirmation from browser-local behavior.
- Claiming commercial publication rights or completing legal/operational launch review.

## Acceptance Criteria

- Collection cards align by image, metadata, full title, and price/status rows across desktop and responsive layouts.
- Canonical zero amounts render `Free` and remain addable only when source availability is true.
- Unavailable products display `Currently unavailable`, may show an existing verified price, and expose no purchase action.
- Product detail aligns the image and information column and clearly separates category, title, price, availability, Product reference, description, verified facts, variants, and purchase state.
- No price, SKU, variant, stock, material, claim, or image is invented or modified in the canonical catalog.
- Visitor-facing content remains English-only and uses LEANGEL VONIX branding.
- Merchant facts, footer structure, policies, service area, return window, accessibility, reduced-motion behavior, and browser-local commerce boundaries remain unchanged.
- Raw catalog rights remain `scraped-pending-license`; commercial publication remains blocked pending recorded permission.
- Legal and operational review remains required before public launch.
- Fresh tests, typecheck, build, browser QA, screenshot inspection, and independent review pass before completion is claimed.

## Authorization Boundary

The design specification may be stored locally. No staging, commit, merge, reset, clean, push, pull request, deployment, external service, or catalog rewrite is authorized by this approval.

