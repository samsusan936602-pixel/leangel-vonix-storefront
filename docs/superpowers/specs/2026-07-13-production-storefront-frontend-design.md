# Production Storefront Frontend Design

## Goal

Turn Quiet Nature Studio into a complete, production-shaped storefront experience while keeping this phase frontend-only. Visitors move through discovery, product details, cart, checkout, and order confirmation without seeing internal development, sourcing, licensing, pre-launch, placeholder, or demo language.

The implementation does not connect payment, inventory, email, logistics, CMS, analytics, Shopify, or any other external commercial service. Checkout completion is a browser-only interaction result and does not create a server order, capture payment, reserve inventory, or send communications.

## Approved Product Principles

- Present the site as a cohesive real storefront, not as a pre-launch or demo experience.
- Keep internal provenance, audit, and source evidence in the repository, but never expose those fields in visitor UI or public metadata.
- Preserve the mature botanical, tactile, adult-oriented visual direction.
- Never invent missing product facts. Unknown facts are omitted.
- Remove unsupported commercial claims such as best seller, most-loved, customer reviews, sustainability, delivery promises, and return promises unless they have verified supporting data.
- Do not add dependencies or external service integrations in this phase.
- Preserve all current user files, scraped data, images, QA artifacts, and audit evidence.

## Scope

### Included

- Production-shaped home, collection, product detail, cart, checkout, and order-confirmation experiences.
- A replaceable frontend commerce adapter.
- Centralized product purchasability rules.
- Currency-safe filtering, sorting, cart totals, and checkout boundaries.
- Facets derived from catalog data instead of static empty options.
- Removal of internal and unsupported visitor-facing copy.
- Reliable browser-local cart and checkout interaction state.
- Accessible validation, dialogs, responsive layouts, and keyboard flows.
- Unit, component, build, and real-browser verification.

### Excluded

- Real payment authorization or capture.
- Server-side order persistence.
- Inventory reservation or synchronization.
- Tax, shipping, address, or discount provider integrations.
- Transactional email, customer accounts, fulfillment, refunds, or webhooks.
- Shopify or another commerce platform.
- CMS, analytics, advertising, consent-platform, or newsletter integrations.
- Public deployment as part of this implementation cycle.
- Fabricating product facts to fill empty fields.

## Architecture

Use a replaceable frontend commerce adapter rather than embedding simulated commerce logic directly in page components.

### Catalog Boundary

The catalog exposes only visitor-safe product fields needed by the storefront. Internal provenance and audit fields remain available to internal scripts and reports through a separate type and are not passed into visitor components.

Visitor product fields include:

- Identity: id, handle, title, brand when known, category.
- Presentation: description, image, image dimensions, accessible alt text.
- Verified facts: skill level, project time, materials, included items when known.
- Commerce presentation: variants, price, currency, and source availability.

Missing optional facts remain absent. Components omit empty sections.

### Cart Boundary

The cart is the only layer allowed to create and change cart lines. It uses one shared `canAddToCart` rule so product cards, product details, restored local data, and checkout validation agree.

Cart state remains browser-local. It safely recovers from malformed or outdated stored data. Products using different currencies cannot be combined into one checkout total.

### Checkout Boundary

Checkout owns frontend validation, delivery presentation, order review, submission state, and the browser-only confirmation result. It does not pretend to communicate with an external system internally: the adapter result explicitly records that no server operation occurred, while visitor copy stays focused on the completed onsite interaction and does not claim payment, inventory reservation, shipment, or email delivery.

### Commerce Adapter

The UI depends on a stable adapter interface for:

- Listing visitor-safe products.
- Looking up a product.
- Validating cart lines.
- Calculating frontend presentation totals.
- Producing a browser-session checkout result.

The initial implementation is local. A future real backend can implement the same interface without requiring page-level rewrites.

## Visitor Journey

The primary journey is:

`Home -> Collection -> Product detail -> Cart -> Checkout -> Order confirmation`

### Home

- Preserve the approved hero, typography, palette, photography, and adult-oriented tone.
- Replace `Best Sellers` and `Our most-loved kits` with neutral, supportable featured-collection language.
- Remove or repair links whose query parameters do not change catalog results.
- Do not display demo, pre-launch, sourcing, licensing, or placeholder language.

### Collection

- Show real catalog titles, images, original currency prices, and source availability.
- Derive facet options and counts from the current catalog.
- Hide facet groups with no meaningful data.
- Do not interpret `Not specified` as zero project hours.
- Make currency context explicit before applying price filters or sorting.
- Do not compare raw USD and AUD values.
- Keep the existing URL-backed filter, Back/Forward, mobile drawer, focus, and empty-state behavior.

### Product Card

- Use the centralized purchasability rule.
- Never allow Quick add for an unavailable or structurally invalid variant.
- Remove non-functional Wishlist controls unless a credible browser-local interaction is implemented.
- Omit ratings when there is no verified review data.

### Product Detail

- Present only visitor-relevant, verified information.
- Remove source URLs, scrape dates, internal license wording, and audit state from the visitor page.
- Omit empty skill, time, materials, included-items, and option sections.
- Disable purchasing when the active variant is not purchasable.

### Cart

- Restore cart lines from local storage after validating their schema and current purchasability.
- Group or separate cart state by currency; never produce a mixed-currency subtotal.
- Provide accessible quantity editing and removal.
- Implement dialog focus containment, Escape dismissal, background scroll lock, and trigger-focus restoration.
- Do not claim taxes or shipping have been calculated by a real service.

### Checkout

- Collect contact and delivery fields for frontend interaction only.
- Provide field-level validation with programmatic error association.
- Focus the first invalid field after submission.
- Display only internally defined presentation shipping choices and totals without claiming live rates, tax authority calculation, payment, or fulfillment.
- Do not show card inputs in this phase.
- Prevent submission when cart data is invalid, unavailable, empty, or mixed-currency.

### Order Confirmation

- Generate a browser-session confirmation identifier.
- Show the non-sensitive order summary required for the onsite flow.
- Do not state that payment succeeded, inventory was reserved, an email was sent, or fulfillment began.
- Persist only the minimum non-sensitive summary needed for refresh recovery.

## Data Rules

- `availability` is explicit and distinct from the existence of a price.
- A purchasable variant requires a valid id, SKU, finite non-negative price, supported currency, and positive source availability.
- Missing price, currency, variant, or availability makes a product non-purchasable.
- Product facts are either source-backed, manually verified, or absent.
- Internal provenance data is never serialized into visitor component props or public structured metadata.
- Currency is part of cart identity and all displayed totals.
- Facet values come from actual non-empty catalog values.
- Unsupported and malformed URL values remain ignored without throwing.

## Copy Rules

Remove visitor-facing references to:

- Demo storefront, demo checkout, demo account, demo order, and demo preferences.
- Pre-launch, usage permission pending, pending license, captured listing, and original product page.
- Placeholder, future service, and implementation-ready draft.
- Best seller, most-loved, new arrival, review, sustainability, shipping, return, or ethical claims without evidence.

Replacement copy must describe what the visitor can currently see or do. It must not claim external side effects that this frontend cannot perform.

## Error Handling

- Invalid local cart storage resets safely without crashing the page.
- Stale or unavailable cart lines are blocked before checkout and can be removed.
- Missing catalog facts hide their associated UI rather than rendering fallback claims.
- Mixed currencies prevent checkout and direct the visitor to keep one currency group.
- Checkout errors are associated with fields and summarized accessibly.
- Double submission is prevented while the frontend transition is active.
- Refreshing confirmation restores only a valid, minimal local summary.

## Accessibility

Target WCAG 2.2 AA behavior without claiming compliance until testing is complete.

- Preserve semantic landmarks and heading order.
- Keep visible focus on every interactive control.
- Use dialog semantics, focus containment, Escape, scroll lock, and focus restoration for cart and filter drawers.
- Announce result-count and cart changes through appropriate live regions.
- Associate checkout errors and instructions with their fields.
- Maintain at least 44px mobile targets where controls are dense.
- Preserve reduced-motion behavior.
- Verify reflow and operation at desktop, mobile, 200% zoom, and keyboard-only interaction.

## Testing Strategy

Strict TDD applies to every behavior change.

### Unit Tests

- Purchasability rules and invalid variant handling.
- Currency-safe cart operations and totals.
- Cart storage migration and corruption recovery.
- Dynamic facet generation and counts.
- Unknown-time handling that does not treat missing data as zero.
- Currency-aware price filters and sorting.
- Browser-session checkout result rules.

### Component Tests

- Product card and product detail purchasing consistency.
- Removal or completion of non-functional controls.
- Dynamic collection facets.
- Currency cart boundaries.
- Cart dialog accessibility behavior.
- Checkout validation, invalid-cart blocking, submission state, and confirmation.
- Absence of internal, demo, unsupported, and source-audit copy from visitor surfaces.

### Full Verification

- Run `npm test`.
- Run `npm run typecheck`.
- Run `npm run build` and require the expected static-page result unless an explicitly approved architecture change explains it.
- Use Playwright CLI to verify the complete desktop and mobile journey.
- Capture and inspect home, collection, detail, cart, checkout, and confirmation screenshots.
- Verify keyboard operation, refresh recovery, responsive reflow, no horizontal overflow, reduced motion, and zero console/page errors.
- Report git status accurately and leave all files unstaged and uncommitted unless the user explicitly authorizes otherwise.

## Acceptance Criteria

- The primary storefront journey works from discovery through browser-session confirmation.
- No visitor page contains demo, pre-launch, licensing, scrape, source-audit, placeholder, or future-service language.
- No unsupported best-seller, review, sustainability, shipping, return, or popularity claim remains.
- Product cards and detail pages enforce the same purchasability rule.
- Unavailable products cannot be added through any UI path or restored as valid checkout lines.
- Missing product facts are omitted and never guessed.
- Empty facet groups are absent, and missing time does not match a time range.
- Mixed currencies are never combined or compared as if equivalent.
- Cart and filter drawers meet the defined keyboard and focus behavior.
- Checkout does not claim payment, server order creation, inventory reservation, email, or fulfillment.
- Existing user assets, scraped data, audit evidence, and visual direction remain intact.
- Tests, type checking, production build, and real-browser QA pass before implementation is described as complete.

## Implementation Constraints

- Do not reinitialize or clean the repository.
- Do not delete or replace existing product images, scraped data, audit evidence, or user files.
- Do not add dependencies without separate approval.
- Do not connect external services.
- Do not stage, commit, merge, push, or create a pull request without explicit authorization.
- Do not begin implementation until the user reviews and approves this written specification and a separate implementation plan is created.
