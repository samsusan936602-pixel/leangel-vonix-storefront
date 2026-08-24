# LEANGEL VONIX Workshop Ledger Product Detail Design

## Goal

Redesign every LEANGEL VONIX product-detail page around the selected visual direction: a broad editorial title band followed by a real product image and a compact purchase ledger. The page must help visitors understand the product, canonical price, availability, reference, description, and relevant policies without adding unsupported commerce claims or catalog facts.

## Selected Visual Target

- Selected ideation result: option 2, generated image `C:\Users\app\.codex\generated_images\019f5ac5-696f-7031-9b5a-81798a06602e\exec-ede0433a-3f02-463d-b164-2ae6aee57f63.png`.
- Current supplied state: `C:\Users\app\AppData\Local\Temp\codex-clipboard-6817698d-b8c1-466b-8c92-419ed12d2294.png`.
- Target desktop viewport: 1440 x 1024.
- Required mobile viewport: 390 x 844.

The selected image is authoritative for hierarchy, proportions, ledger styling, dividers, and visual rhythm. Existing production assets, navigation, brand tokens, and canonical product data remain authoritative where the concept image generated unsupported content.

## Research Basis

The redesign adopts current product-page principles supported by Baymard's 2026 product-page benchmark and Shopify's 2026 product-page guidance:

- put imagery, price, availability, and the primary action in a clear decision sequence;
- keep the primary action prominent and uncluttered;
- organize longer details into concise disclosure rows;
- prioritize mobile readability and action access;
- avoid adding generic persuasion modules that the catalog cannot support.

This is pattern research, not a visual clone of another brand.

## Brand and Visual System

Preserve the current LEANGEL VONIX system:

- cream and parchment surfaces;
- forest-green primary action and accents;
- charcoal body copy;
- Cormorant Garamond display typography;
- Manrope interface typography;
- square-free, shadow-free, mature editorial composition;
- hairline dividers, generous whitespace, and restrained motion;
- real canonical product imagery at its intrinsic aspect ratio.

Do not add gradients, glass effects, generic rounded cards, invented badges, decorative CSS art, new illustrations, or substitute product imagery.

## Desktop Structure

### Existing global header

The production header remains unchanged: `KITS`, `CRAFTS`, `FOR BEGINNERS`, `GUIDES`, and `ABOUT`, plus the existing search and bag controls. The generated concept's `Shop`, `Patterns`, `Journal`, and `Contact` labels are not implemented.

### Editorial title band

Below the header:

1. Breadcrumb: Shop / category / product title.
2. Canonical category eyebrow.
3. Full product title in large display type.

The title remains complete and may wrap naturally. It is never truncated.

### Workshop composition

Below the title band, use a two-column desktop grid:

- Left: canonical product image on a quiet neutral surface, displayed at its intrinsic aspect ratio.
- Right: a purchase ledger with a subtle left divider and a desktop sticky position beneath the site header.

The ledger order is:

1. Canonical formatted price and separate availability.
2. Primary Add to cart action when the selected canonical variant is purchasable, or the existing non-interactive unavailable state.
3. Canonical SKU labeled `Product reference`.
4. Source-backed tagline or description.
5. Meaningful canonical variant controls, only when verified variants exist.
6. Verified product facts, Included, or Materials disclosures only when populated.
7. Shipping & returns disclosure.

The primary button remains `Add to cart · {canonical formatted price}`. The selected merchant price overlay will make the 15 approved variants display `$9.90`; no component hard-codes that price.

## Shipping and Returns Disclosure

Add one disclosure sourced only from `src/config/merchant.ts` and existing policy routes:

- `United States service`, derived from `merchant.serviceCountries`;
- `Return requests within 7 calendar days after delivery`, derived from `merchant.returnWindowDays`;
- links to the existing Shipping Policy and Returns and Refunds pages.

Do not show support email or support hours. Both remain unset. Do not claim delivery dates, live inventory, payment processing, order creation, email, carrier, shipping, or fulfillment side effects.

## Unsupported Concept Content

The following generated concept details are deliberately omitted:

- `Need help?`, because support email and support hours are unset;
- empty `Product details` rows;
- `Patterns`, `Journal`, or other new navigation;
- ratings, reviews, testimonials, stock counts, quantities, discounts, wishlist, payment logos, trust badges, recommendations, alternate gallery images, fake variants, materials, included items, guarantees, or invented claims.

## Responsive Behavior

At 900px and below, the layout becomes a single-column decision flow:

1. breadcrumb and editorial title band;
2. compact price, availability, primary action, and Product reference;
3. canonical product image;
4. description, meaningful variants, verified facts, and policy disclosure.

This mobile reordering keeps the purchase decision reachable without waiting through a tall portrait image. It uses one real purchase control, not a duplicated floating button.

At 390px:

- no horizontal overflow;
- full title remains readable;
- primary action remains at least 44 CSS pixels high;
- product image retains its intrinsic proportions;
- disclosures remain keyboard-operable;
- no sticky element obscures content;
- reduced-motion behavior remains intact.

## Interaction and Accessibility

- Breadcrumb, policy links, product controls, disclosure summaries, and the purchase action remain keyboard accessible.
- Focus-visible states use the existing apricot/forest treatment.
- Price and availability remain separate text nodes.
- Disclosure rows use native `details` and `summary` semantics.
- Unavailable products expose no enabled or disabled purchase button.
- Product images retain canonical alt text.
- No interaction depends exclusively on hover.
- Text and controls remain usable at a 200%-equivalent layout width.

## Data and Commerce Boundaries

- Execute the approved merchant price override plan before visual verification.
- Preserve all 15 existing `PAT` SKUs, variant IDs, availability values, and selected options.
- Keep `src/data/real-catalog.json`, raw scraped ledgers, images, source URLs, and licensing evidence unchanged.
- Cart and checkout continue to resolve and revalidate effective canonical variant ID, SKU, price, and currency.
- Checkout and confirmation remain browser-local.
- Catalog rights remain `scraped-pending-license`; public commercial publication remains blocked pending permissions.
- Legal and operational review remain required before launch.

## Testing Strategy

Strict TDD applies.

### Component tests

- Verify the title is rendered in the editorial heading band before the workshop composition.
- Verify price/status and Product reference are in the purchase ledger.
- Verify the policy disclosure derives United States and 7-day facts from merchant config.
- Verify empty Included, Materials, and Product details rows do not render.
- Verify a purchasable selected variant adds the exact canonical ID, SKU, price, and currency.
- Verify unavailable products render the ledger state without a purchase button.
- Preserve synthetic meaningful-variant selection tests.

### Browser and visual QA

- Add stable selectors and geometry assertions for the title band, image, and ledger at 1440 x 1024.
- Verify the desktop ledger remains below the header and does not overlap the footer.
- Verify the 390 x 844 order is purchase summary, image, then narrative/disclosures.
- Verify the approved `$9.90` product and an unavailable `$9.90` product.
- Verify native disclosure behavior, policy links, keyboard focus, 200%-equivalent layout, reduced motion, image validity, no horizontal overflow, and zero console/page errors.
- Compare the selected option 2 image and rendered implementation together in the same visual input.
- Record every P0/P1/P2 iteration in `design-qa.md`.

## Acceptance Criteria

- The page visibly follows selected option 2's title-band and workshop-ledger hierarchy while retaining the real LEANGEL VONIX header.
- Product imagery, price, availability, reference, variants, facts, and purchase payload remain canonical.
- The 15 approved price overrides display `$9.90` without changing SKU or availability.
- Empty or unsupported content is omitted rather than invented.
- Desktop, mobile, keyboard, reduced-motion, and 200%-equivalent checks pass.
- Raw catalog evidence and licensing status remain unchanged.
- Fresh tests, typecheck, static build, production Playwright, screenshot comparison, design QA, and independent review pass before completion.

