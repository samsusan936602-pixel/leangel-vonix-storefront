# Design QA — LEANGEL VONIX

- Source visual truth: `C:\Users\app\.codex\generated_images\019f4f7a-f2ca-7470-a6fc-d89a5f6a13b5\exec-996f8e4f-f593-4d79-b6be-22318a178952.png`
- Desktop implementation: `D:\codex-project\web8\output\playwright\.playwright-cli\page-2026-07-11T11-30-20-620Z.png`
- Mobile implementation: `D:\codex-project\web8\output\playwright\.playwright-cli\page-2026-07-11T11-26-17-834Z.png`
- Same-canvas comparison: `D:\codex-project\web8\output\playwright\design-comparison.jpg`
- Desktop viewport/state: 1440 × 1000, home page, empty cart
- Mobile viewport/state: 390 × 844, home page, navigation closed

## Full-view comparison evidence

The implementation preserves the selected concept's parchment/forest palette, quiet botanical photography, large editorial serif headline, restrained sans-serif navigation, left editorial hero panel, adult maker subject, shop-by-mood sequence, five-category commerce grid, product cards, slow-evening story, and dark forest footer. The generated production hero and five square kit photographs share the source's natural window light, tactile material focus, and mature—not child-directed—art direction.

The implementation deliberately omits the mock's illustrated torn-paper and botanical edge drawings because substituting them with CSS or hand-authored SVG artwork would violate the asset-fidelity rule. The solid paper panel keeps equivalent hierarchy without introducing a fake asset.

## Focused comparison evidence

- Hero: Cormorant Garamond closely matches the source's high-contrast editorial serif; Manrope supplies the compact UI labels. The 680 px desktop hero now exposes the next section cue in a 1000 px viewport and matches the source's page rhythm more closely.
- Product imagery: all five visible kit categories use dedicated high-resolution raster assets with consistent crop, palette, light, and surface treatment. No placeholder, watermark, CSS drawing, or inline SVG asset is present.
- Mobile: the 390 px capture shows no horizontal overflow, clipped heading, hidden CTA, or off-screen persistent action. The menu collapses to a 44 px-class icon target and the hero hierarchy remains intact.
- Controls: Phosphor icons use a consistent outline family. Quick add, cart drawer, quantity controls, filtering, auth demo, privacy choices, and checkout controls expose real focusable elements and visible states.

## Findings and comparison history

### Iteration 1

- [P2] Desktop hero occupied nearly the full 1000 px viewport, delaying the source's shop-by-mood cue.
  - Fix: limited the desktop hero to 680 px while retaining the source crop and paper panel.
  - Post-fix evidence: `page-2026-07-11T11-30-20-620Z.png` shows the shop-by-mood divider within the first viewport.
- [P2] Browser console reported a missing default favicon.
  - Fix: declared a real generated raster icon in Next metadata.
  - Post-fix evidence: Playwright console check after reload returned 0 errors and 0 warnings.
- [P3] The selected mock includes decorative torn-paper/botanical illustration edges.
  - Decision: accepted as non-blocking; the implementation uses a clean paper surface rather than an inaccurate code-drawn substitute.

## Required fidelity surfaces

- Fonts and typography: passed. Display/body families, scale, line height, weight, and letter spacing preserve the concept hierarchy at desktop and mobile.
- Spacing and layout rhythm: passed after the 680 px hero correction. Section margins, five-column desktop product rhythm, and mobile two-column commerce density are coherent.
- Colors and tokens: passed. Forest `#24483A`, parchment `#F3EEE4`, lavender `#8C7A96`, moss `#A8B395`, apricot `#D99370`, and charcoal `#242624` are implemented as shared tokens with sufficient primary text contrast.
- Image quality and asset fidelity: passed. Six high-resolution generated raster assets are present with correct subject matter and no watermarks.
- Copy and content: passed. Adult, beginner-friendly, screen-free positioning is consistent; demo commerce, reviews, policies, payment, and contact behavior are disclosed rather than represented as live.
- Responsiveness: passed at 1440 × 1000 and 390 × 844 for the primary home state.
- Accessibility: passed for semantic landmarks, heading order, labels, keyboard-reachable core controls, alternative text, reduced-motion handling, and visible focus via browser defaults. Ongoing launch QA remains required after real services and content are connected.

## Primary interactions tested

1. Home-page first quick-add opened the cart and persisted one correct variant at $39.99.
2. Cart drawer exposed quantity controls, subtotal, full cart, and checkout navigation.
3. Checkout accepted labeled contact and Colorado delivery fields, displayed shipping and estimated state tax, required demo/legal acknowledgement, and intentionally exposed no payment-card inputs.
4. Demo order confirmation rendered and cleared the cart.
5. Browser console was checked after the final desktop reload: 0 errors, 0 warnings.

## Follow-up polish

- P3: commission original botanical/torn-paper edge illustrations if the final brand wants exact decorative fidelity; add them only as licensed raster assets.
- P3: replace the project name and all launch placeholders after trademark, domain, company-address, legal, tax, and operational review.

final result: passed

## 2026-07-14 Catalog trust and product discovery

- Fresh production export generated 126/126 pages. Playwright production QA passed 3/3 scenarios in 44.0 seconds against the local static export.
- Desktop discovery evidence: `qa/screenshots/production-product-discovery-1440x1200.png`. The full-width related section uses four equal columns with common image, title, divider, price, and availability alignment plus a 96px section break.
- Mobile discovery evidence: `qa/screenshots/production-product-discovery-390x844.png`. The related section collapses to one column, preserves generous vertical rhythm, and has no horizontal overflow or clipped actions.
- Media viewer evidence: `qa/screenshots/production-product-viewer-1440x1024.png`. It uses the canonical product image and alternative text, keeps the close control inside the viewport, moves focus into the dialog, traps Tab navigation, locks body scrolling, and restores focus for Escape, backdrop, and close-button dismissal.
- Browser checks also verified deterministic four-item same-category discovery, exclusion of the current product, unique product links, absence of unsupported recommendation claims, and exact related-card title/price propagation through Quick add into the cart.
- Reduced-motion checks confirmed zero transition and animation durations for the viewer as well as the existing catalog controls. Desktop, 720px equivalent-zoom, and 390px layouts remained within horizontal bounds.
- All three new screenshots were opened at original resolution and visually inspected. The related cards are aligned and materially less crowded than the rejected reference state; no actionable P0, P1, or P2 visual mismatch remains.
- Rights and publication readiness remain an internal gate. This visual/browser result does not claim commercial launch readiness, licensed publication rights, payment processing, server order creation, inventory reservation, email, shipping, or fulfillment.

Catalog trust and product discovery visual result: passed, with publication still blocked pending permission, legal, and operational approval.

## 2026-07-14 Formal storefront copy pass

- Removed visitor-facing language that described the store as browsing-only, browser-local, frontend-only, unable to accept orders or payments, dependent on a future commerce connection, or subject to internal counsel/operational review.
- Rewrote Privacy, Terms, Shipping, Returns, FAQ, homepage, shop, account, account assistance, privacy choices, accessibility, cart, checkout, and confirmation copy in a consistent formal retail voice.
- Terms now present checkout as preparation of an order request and state that only explicit Customer Care confirmation creates an accepted order. Privacy uses conventional collection, use, sharing, retention, security, and privacy-rights language without claiming an unverified payment provider. Shipping and Returns preserve the configured United States service area, 7.95/75 shipping rule, seven-day return window, return-shipping responsibilities, and original-payment-method refund language.
- The visitor-copy boundary now rejects `browser-local`, storage-engine disclosures, no-order/no-payment language, future-order qualifiers, frontend disclaimers, real-payment caveats, and internal counsel/legal/operational review language across rendered pages and production browser QA.
- Checkout now prepares a short-lived `LVX-` order-request reference, retains the cart, directs the visitor to call Customer Care, and discards old confirmation storage on load. It does not claim order acceptance, payment, email, inventory reservation, shipment, or fulfillment. Account, registration, and password routes now direct visitors to Customer Care instead of implying unavailable account capabilities.
- Accepted original-resolution evidence: `qa/screenshots/production-privacy-1440x1000.png`, `production-terms-1440x1000.png`, `production-shipping-1440x1000.png`, `production-returns-1440x1000.png`, `production-checkout-1440x1000.png`, and `production-confirmation-1440x1000.png`. The final confirmation capture shows `Order request ready`, `1 item`, and the Customer Care call action; all listed evidence was visually inspected with no unfinished-store wording, clipping, overflow, or actionable P0/P1/P2 issue.
- Fresh verification: 20 test files and 184/184 tests passed; TypeScript passed; production export generated 126/126 pages; the catalog bundle boundary passed across 39 JavaScript chunks; Playwright passed 3/3 scenarios in 1.0 minute after the final FAQ correction. The first browser run encountered a transient Windows file-open error while replacing an existing screenshot; exclusive-open verification succeeded immediately afterward and the unchanged full suite passed on retry.
- Internal permission, legal, and operational launch gates remain separate from public copy. This copy pass does not change the intentional publication-audit failure or authorize commercial publication of pending-license catalog material.

Formal storefront copy result: passed for visitor-facing presentation; publication remains blocked by the internal permissions gate.

## 2026-07-13 Workshop Ledger product detail redesign

Selected visual target:

- `C:\Users\app\.codex\generated_images\019f5ac5-696f-7031-9b5a-81798a06602e\exec-ede0433a-3f02-463d-b164-2ae6aee57f63.png` (approved option 2).

Implementation evidence:

- `D:\codex-project\web8\qa\screenshots\production-product-workshop-1440x1024.png` at 1440 x 1024 with Shipping and returns expanded for direct target comparison.
- `D:\codex-project\web8\qa\screenshots\production-product-1440x1000.png` and `production-product-unavailable-1440x1000.png`, refreshed full-page available and unavailable production evidence.
- `D:\codex-project\web8\qa\screenshots\production-product-390x844.png`, mobile purchase-summary-first evidence.

Intentional target corrections: production retains the approved `KITS`, `CRAFTS`, `FOR BEGINNERS`, `GUIDES`, and `ABOUT` navigation; omits the generated `Need help?` row because support email and hours are unset; omits empty Product details; preserves intrinsic 2:3 source imagery; and keeps only source-backed description, facts, variants, and policy information.

### Iteration history

| Viewport | Priority | Finding | Fix | Result |
| --- | --- | --- | --- | --- |
| 1440 x 1024 | P1 | The first implementation used an oversized desktop title that wrapped to two lines and made the title band substantially taller than option 2. | Added browser geometry assertions, reduced only the desktop title scale and line height, and retained the complete untruncated title. | Focused desktop Playwright moved RED to GREEN; title renders on one line and remains within a 120px geometry bound. |
| 1440 x 1024 | P2 | Combined title-band and workshop top spacing exposed less product media in the first viewport than the target. | Tightened desktop heading padding, breadcrumb rhythm, and workshop top spacing without changing mobile rules or source-image proportions. | Heading band remains at or below 300px; final target-and-production comparison shows aligned editorial rhythm. |
| Full-page desktop | P2 | Chromium's full-page compositor exposed the off-screen, unfocused skip link in evidence imagery. | Applied the existing screenshot-only `.skip-link:not(:focus)` visibility rule used by checkout evidence. | Refreshed product captures contain no screenshot artifact; runtime skip-link behavior is unchanged. |
| 390 x 844 | Pass | Purchase information needed to remain reachable before the tall portrait image. | Responsive `display: contents` ordering places the single purchase summary before the gallery and narrative. | Browser geometry confirms summary, image, then narrative; no overflow or duplicated CTA. |

### Final visual and interaction result

- The heading band, two-column image/ledger composition, hairline divider, full-width forest CTA, reference row, description, and native disclosure treatment visibly follow option 2 while preserving the existing LEANGEL VONIX system.
- All 15 merchant-approved former zero-amount variants now project `$9.90 USD` through a typed catalog override. Their existing IDs, PAT SKUs, selected options, and 9-available/6-unavailable split remain unchanged; raw sourcing data is unedited.
- Shipping and returns renders only `United States service` and the 7-calendar-day request window from `src/config/merchant.ts`, with links to the existing policies. No email, support hours, fulfillment claim, rating, review, stock count, fake variant, fake material, or empty detail row appears.
- Available products retain one keyboard-operable canonical Add to cart control. Unavailable products expose price and reference context without a purchase button. Native disclosures, focus-visible states, reduced motion, mobile order, intrinsic imagery, and 200%-equivalent layout remain covered.
- Final production Playwright run against `http://localhost:4173`: 3/3 passed with zero collected console/page errors.

final result: passed

### Independent review follow-up

The first independent Workshop Ledger review found three coverage/accessibility items while confirming the price override, canonical identity, source immutability, merchant facts, English boundary, commerce claims, intrinsic imagery, reduced motion, footer, and policy content were sound.

| Priority | Finding | TDD evidence and fix | Result |
| --- | --- | --- | --- |
| Important | Add to cart used the browser-default focus outline. | Browser QA first failed RED on `1px auto` black. `.product-ledger .button:focus-visible` now shares the existing `3px solid var(--apricot)` treatment. | Focused desktop Playwright passed. |
| Important | Sticky ledger scrolling and footer boundary were not asserted. | Browser QA now scrolls instantly to the sticky range, polls for the 118px top offset, compares that offset with the header height, scrolls to the footer, and requires the ledger bottom to remain at or above the footer top. | Focused desktop Playwright passed. |
| Minor | Disclosure behavior was pointer-tested only. | Browser QA focuses the native summary, expands it with Enter, verifies the apricot focus outline, tabs into Shipping Policy, and verifies link focus and both policy destinations. | Focused desktop Playwright passed. |

Independent re-review result: no findings; all three items are resolved with no observed regression.

## Catalog filters — 2026-07-12

- Accepted desktop evidence: `D:\codex-project\web8\output\playwright\catalog-filters-desktop-1440x1000.png`
- Accepted mobile evidence: `D:\codex-project\web8\output\playwright\catalog-filters-mobile-390x844.png`
- Desktop viewport/state: 1440 × 1000, filter panel open with Bookbinding, `$40–59.99`, Beginner, and Up to 6 hours selected; normalized URL `?category=bookbinding&price=40-60&level=beginner&time=up-to-6`; 7 matching kits.
- Mobile viewport/state: 390 × 844, right-side filter dialog open with Bookbinding and Beginner selected; normalized URL `?category=bookbinding&level=beginner`; sticky action reads `Show 18 kits`.

### Interaction and accessibility verification

- URL restoration: passed. Reload restored all four desktop controls, their active chips, and the 7-item result set. Route-level Back returned from the filtered shop to `/`; Forward returned to the filtered URL and restored Bookbinding, Beginner, and the 18-item result set.
- Active chips and removal: passed. All four selected desktop filters rendered removable action labels. Removing `$40–59.99` removed the URL parameter and increased the result count from 7 to 9.
- Clear recovery and empty state: passed. A no-match search displayed `No kits found`; `Clear all filters` removed the query and filters and restored all 100 products.
- Mobile dialog: passed. The drawer exposes `role="dialog"`, `aria-modal="true"`, and the accessible name `Filter kits`; the result action closed the drawer without discarding selected filters.
- Keyboard and focus: passed. Opening focused the close control, Shift+Tab wrapped to the final Apply control, Escape closed the drawer, and focus returned to the mobile trigger. Backdrop dismissal also restored focus and background scrolling.
- Responsive layout: passed. `document.documentElement.scrollWidth > window.innerWidth` returned `false` at both 1440 × 1000 and 390 × 844. Both screenshots were opened and visually inspected; the desktop panel retains the approved parchment/forest editorial direction, and the mobile drawer has no clipped labels, controls, or sticky actions.
- Reduced motion: passed. With `prefers-reduced-motion: reduce`, the drawer reported `0s` transition and animation durations.
- Browser console: passed with 0 errors in the desktop and mobile flows. The existing Next.js development-only LCP image warning remained non-blocking and is unrelated to catalog filtering.
- Automated regression: 100 unique Demo SKUs and all existing catalog/cart invariants remain covered; the production static export generated 126 pages.

### Local-feature limit

Shopify inventory, real variants, real reviews, backend search, and server-side product fetching were not tested because they remain explicitly outside this local frontend feature.

Catalog filters result: passed

## Real catalog replacement — 2026-07-12

- Desktop evidence: `D:\codex-project\web8\qa\screenshots\real-catalog-1440x1000.png`
- Mobile evidence: `D:\codex-project\web8\qa\screenshots\real-catalog-390x844.png`
- Source ledger: `D:\codex-project\web8\data\scraped\license-audit.json`
- Imported catalog: 100 unique products and SKUs, balanced at 20 each for crochet, embroidery, painting, clay craft, and bookbinding.
- Public listing sources: DMC (40), Lightwish (20), Sculpd (10), TALAS (20), Nirii (7), and Sunday & Clay (3).
- Image gate: every locally stored product image is at least 1200 × 1200; the minimum accepted dimensions are 1200 × 1200. Product pages preserve the original listing and image URLs.
- Rights state: every record is explicitly `scraped-pending-license`. Commercial-use permission must be obtained and recorded before any public launch.

### Real-browser verification

- Desktop 1440 × 1000: passed category filtering, normalized URL restoration, route-level Back navigation, clear-all recovery, no-match empty state, sourced product detail, original-listing link, zero horizontal overflow, and zero console/page errors.
- Mobile 390 × 844: passed URL restoration, filter dialog opening, Tab/Shift+Tab keyboard operation, Escape dismissal, focus restoration, category replacement, apply action, image loading, zero horizontal overflow, and zero console/page errors.
- Visual inspection: the real photography remains compatible with the confirmed mature natural botanical direction. Product cards keep the parchment/forest hierarchy, legible two-column mobile density, and clear product-first crops. No synthetic review scores or demo-photography labels remain.
- Data honesty: unspecified skill and time values are omitted from product presentation; zero/unverified reviews are hidden; price currency is preserved from the source listing (USD or AUD); unavailable source variants are disabled.
- Automated browser QA: `qa/real-catalog.spec.js` passed 2/2 scenarios. Unit/component regression passed 24/24 tests; typecheck and the 126-page production build passed.

Real catalog replacement result: passed for local pre-launch review; blocked from publication until source permissions are obtained.

## Production storefront frontend — 2026-07-13

- Production-faithful target: Next.js static export generated by `npm run build` (126/126 pages), served from `D:\codex-project\web8\out` with `npx --yes serve out` at `http://localhost:51911` (the serving tool selected the available local port). Browser journeys used `/`, `/shop`, `/about`, the first linked `/products/...` route, and `/checkout`.
- Desktop home, 1440 × 1000: `qa/screenshots/production-home-1440x1000.png` — loaded hero and featured-project state.
- Desktop collection, 1440 × 1000: `qa/screenshots/production-shop-1440x1000.png` — 24-card initial batch, currency control, loaded viewport images, and no horizontal overflow.
- Desktop product, 1440 × 1000: `qa/screenshots/production-product-1440x1000.png` — loaded product image, visitor-safe facts, price, and available add-to-cart control.
- Desktop cart, 1440 × 1000: `qa/screenshots/production-cart-1440x1000.png` — open modal drawer with one USD line, quantity controls, subtotal, and checkout action.
- Desktop checkout, 1440 × 1000: `qa/screenshots/production-checkout-1440x1000.png` — lower delivery fields, one shipping presentation, and the full `Place order · $24.44` action visibly inside the captured viewport.
- Desktop confirmation, 1440 × 1000: `qa/screenshots/production-confirmation-1440x1000.png` — browser-session order identifier, item count, total, and return-home action with no payment, transmission, inventory, email, shipping, or fulfillment claim.
- Mobile collection, 390 × 844: `qa/screenshots/production-shop-390x844.png` — toolbar and two-column cards with loaded viewport images and no horizontal overflow.
- Mobile cart, 390 × 844: `qa/screenshots/production-cart-390x844.png` — settled open drawer with complete title, close control, price, and unclipped sticky checkout/view-cart actions.

### Interaction, accessibility, and runtime results

- Desktop journey passed home, collection, product, quick add, cart, checkout first-error focus, valid form submission, and confirmation. The empty submit focused Email and exposed its associated validation message.
- URL restoration passed for `?category=bookbinding`; the checked filter and URL survived route navigation plus Back/Forward traversal.
- Mobile filter and cart dialogs passed Escape dismissal and trigger focus restoration. `document.activeElement` remained inside each dialog; Shift+Tab wrapped first-to-last and Tab wrapped last-to-first. From recorded non-zero page positions, attempted wheel scrolling left `window.scrollY` unchanged while each dialog was open, and normal scrolling resumed after close.
- Mobile sticky actions passed explicit viewport geometry checks: the filter action region and cart checkout button had non-negative top/left bounds and right/bottom edges no greater than 390 × 844.
- Reduced motion passed: checked transition durations resolved to zero with `prefers-reduced-motion: reduce`. Evidence captures were made in reduced-motion mode to avoid transitional/cropped states.
- Runtime invariants passed with 0 console errors and 0 page errors, no horizontal document overflow at either viewport, no visitor-visible forbidden development language, and no mixed-currency cart total. The stable `Victoria Sponge` unavailable card rendered `Unavailable` and contained zero Quick add buttons. All viewport-visible images had positive natural dimensions.
- Accessible facet copy passed the singular/plural rule: `1 result` and plural `results` otherwise.
- All eight accepted screenshots were opened at original resolution and visually inspected. A transitional mobile-cart capture was rejected and recaptured after animations were disabled; only the settled image listed above is accepted.

### Technical limit

Checkout confirmation and persisted state remain browser-local by approved design. This QA did not test or claim any external payment, server order creation, email delivery, inventory reservation, shipment, or fulfillment side effect.

### Final-review recovery and integrity pass — 2026-07-13

- Re-ran the production static export at 1440 × 1000 and 390 × 844 after catalog-authoritative cart reconciliation, explicit multi-variant purchasing, checkout retry safety, and visitor-copy corrections.
- Recaptured and visually accepted `qa/screenshots/production-cart-1440x1000.png`, `qa/screenshots/production-cart-390x844.png`, and `qa/screenshots/production-confirmation-1440x1000.png`. Cart delivery copy is neutral and unclipped at both viewports; the refreshed confirmation remains centered, readable, and free of unsupported operational claims.
- The browser journey now reloads `/checkout` after confirmation and verifies the same validated browser-session order identifier remains visible. Malformed confirmation payloads are covered by component tests and are discarded.
- Playwright static-export QA passed 3/3 tests with 0 collected console errors, 0 page errors, no horizontal overflow, loaded visible images, working keyboard focus containment/restoration, and no visitor-visible `before launch`, `backend`, or `taxes calculated` copy.
- Checkout and confirmation remain browser-local; no external commerce side effect was exercised or claimed.

### Active-currency and repeat-checkout pass — 2026-07-13

- The desktop journey now completes an order, reloads its confirmation, adds a new catalog item, and revisits checkout. The live reconciled cart takes precedence and a fresh checkout form is shown instead of the prior confirmation.
- Active-currency collection results now include only structurally valid available variants. Recaptured desktop and mobile collection evidence shows 82 USD products and consistent USD card prices/actions; unavailable or invalid matching variants do not contribute to results or facets.
- Fresh static-export QA passed 3/3 tests with the existing console, page-error, overflow, image, reduced-motion, and keyboard invariants intact.

### Unavailable browsing preservation — 2026-07-13

- Ordinary USD category/search browsing again shows 97 structurally valid products. `Victoria Sponge` remains visible with `Unavailable` and no Quick add control.
- Price facets and price sorting use purchasable variants only; unavailable products do not enter price bands and appear after priced products when sorting.
- Fresh static-export QA passed 3/3 tests; the recaptured collection evidence was inspected and remains unclipped and currency-consistent.

Production storefront frontend result: passed local frontend browser QA.

## LEANGEL VONIX brand, variants, and customer policies — 2026-07-13

- Production target: a fresh `npm run build` static export served from `out` with `npx --yes serve out -l 4173` at `http://localhost:4173`. The production export generated 126/126 pages before capture.
- Brand and language boundary: header, footer, home, shop, product, Contact, FAQ, About, Shipping, Returns, Privacy, Terms, and Accessibility rendered `LEANGEL VONIX` with no visible `Quiet Nature`, Han characters, replacement characters, or known mojibake tokens. No blank support-email or support-hours labels were rendered.
- Central merchant facts: all reviewed customer-care/legal surfaces matched `src/config/merchant.ts`: `LEANGEL VONIX INC`, `909 Nocturne Dr, Salt Lake City, UT 84116, United States`, and `654-654-9889`. The current configuration intentionally provides no support email or published support hours.
- Footer routes: every visible footer link was checked for its intended `href`, an HTTP response below 400, and absence of 404/directory output: `/shop`, all five `/shop/[category]` pages, `/faq`, `/contact`, `/accessibility`, `/about`, and all four policy routes.
- Policy sources: the reviewed route content comes from `src/content/policies.ts`, centralized merchant facts come from `src/config/merchant.ts`, and checkout/shipping behavior is implemented in `src/lib/checkout.ts` and `src/components/checkout-form.tsx`. Accepted policy routes are `/policies/shipping`, `/policies/refund`, `/policies/privacy`, and `/policies/terms`.
- Variant evidence limit: the imported public catalog contains no meaningful verified option groups, so production catalog data was not altered to manufacture controls. `src/components/product-presentation.test.tsx` covers synthetic verified selection, price/SKU changes, unavailable combinations, and cart state. `qa/screenshots/production-variant-component-1440x1000.png` is a test-only render of the real `ProductDetail` component with synthetic verified Size/Color variants; the selected `Large / Sage` state shows `$48.00` and `LARGE-SAGE-SKU`, while `Small / Clay` is disabled. The temporary evidence route was removed before the final build.

### Accepted screenshot evidence

- Home and catalog: `qa/screenshots/production-home-1440x1000.png`, `qa/screenshots/production-shop-1440x1000.png`, and `qa/screenshots/production-shop-390x844.png`.
- Product and verified-variant limit: `qa/screenshots/production-product-1440x1000.png` and `qa/screenshots/production-variant-component-1440x1000.png`.
- Footer bounds: `qa/screenshots/production-footer-1440x1000.png` and `qa/screenshots/production-footer-390x844.png`.
- Customer care and policies: `qa/screenshots/production-contact-1440x1000.png`, `qa/screenshots/production-shipping-1440x1000.png`, `qa/screenshots/production-returns-1440x1000.png`, `qa/screenshots/production-privacy-1440x1000.png`, `qa/screenshots/production-terms-1440x1000.png`, and `qa/screenshots/production-accessibility-1440x1000.png`.
- Existing journey states were also recaptured and accepted: desktop/mobile cart, checkout, and confirmation screenshots under `qa/screenshots/production-*.png`.
- Every changed capture was opened at its original 1440 × 1000 or 390 × 844 resolution. One desktop catalog capture with an unpainted lazy image was rejected; a first-row image settling assertion was added and the accepted capture was recaptured with all four images painted.

### Interaction, accessibility, and runtime result

- Playwright production QA passed all three scenarios. Desktop covered cart, validation focus, checkout, confirmation refresh, repeat checkout, URL/filter history restoration, unavailable products, and all footer/customer-care/legal routes. Mobile covered filter/cart focus traps, Escape dismissal, focus restoration, wheel-scroll locking, sticky actions, and footer bounds. Reduced-motion transition durations resolved to zero.
- The desktop and mobile documents had zero horizontal overflow; footer bounding boxes stayed within their viewports. All viewport-visible images had positive natural dimensions after settling. Collected console errors and page errors were both zero.
- Browser-local checkout remains intentionally non-transactional: no payment, external order, email, inventory, shipping, or fulfillment side effect was claimed or tested.
- Internal gate: legal counsel and operational owners must still review and approve merchant facts, service area, shipping estimate language, return rules, privacy disclosures, terms, accessibility statement, and support operations before launch.

LEANGEL VONIX brand/variants/policies result: passed local browser and evidence review, subject to legal and operational approval.

### Full-page evidence and assertion hardening follow-up - 2026-07-13

- Customer-care/legal and product evidence was recaptured with complete document framing. The legacy `1440x1000` filenames are retained for continuity, but the accepted pixel sizes are Contact 1440x1293, Shipping 1440x1982, Returns 1440x2002, Privacy 1440x2235, Terms 1440x1945, Accessibility 1440x1608, Product 1440x1847, verified variant 1440x1847, and Checkout 1440x1563.
- Every reviewed Contact, FAQ, About, Shipping, Returns, Privacy, Terms, and Accessibility main-content surface now receives a line-aware rejection of label-only `Email:` and `Support hours:` fields; the same rejection also runs against the full body and footer.
- Merchant facts are asserted once each through route-specific semantic fields, with exact legal name, address, phone text, and normalized telephone `href`. Duplicate or conflicting values in those reviewed fields fail the browser test. Contact derives the address from the existing first company-details paragraph, whose normalized lines must be exactly the legal name followed by the address; no production-only QA hook remains.
- Shop capture waits for at least four product images and requires exactly the first four to be complete with positive natural width and height. The generic visible-image health gate now polls for at most five seconds and reports the failing route, image URL, alt text, completion state, and natural dimensions instead of racing a valid lazy load.
- Chromium's full-page compositor can paint the negatively positioned, unfocused skip link. Checkout first proves the link is unfocused at `top: -50px`, then applies a screenshot-only visibility rule to that unfocused link so the accepted full-document capture represents its actual hidden state.
- Exact local PowerShell browser command used (the npm-cache hash and Node installation path are machine-specific):

```powershell
$env:QA_BASE_URL='http://localhost:4173'
$env:NODE_PATH='C:\Users\app\AppData\Local\npm-cache\_npx\420ff84f11983ee5\node_modules'
& 'D:\Program Files\nodejs\node.exe' 'C:\Users\app\AppData\Local\npm-cache\_npx\420ff84f11983ee5\node_modules\@playwright\test\cli.js' test qa/production-storefront.spec.js --workers=1
```

  Portable bootstrap: `npm install --no-save --package-lock=false @playwright/test`, `npx playwright install chromium`, set `QA_BASE_URL`, then run `npx playwright test qa/production-storefront.spec.js --workers=1`.

## 2026-07-13 Final whole-range review fixes

- Public and persisted identity now uses LEANGEL VONIX-derived `LVX-XXXXXXXX` confirmation identifiers, `leangel-vonix-cart`, and `leangel-vonix-checkout-confirmation`. The old cart and confirmation keys are removed safely and cannot restore stale state.
- Canonical cart lines now retain the catalog SKU. Hydration and checkout reconciliation replace caller-controlled or persisted SKU values with the current canonical variant SKU; stale, unavailable, removed, malformed, or wrong-currency variants still fail closed.
- Footer evidence shows exactly four labeled groups: Shop, Customer Care, Legal, and Company. Desktop and 390px captures show the complete designed membership, legal identity, mailing address, phone, and United States scope without a fifth group, email, or hours.
- Contact now lists the complete phone topics and asks callers to have relevant order or product details available. Checkout offers all 50 states and the District of Columbia; the browser journey completed with Washington.
- Shipping, Returns, Privacy, Terms, and Accessibility captures were refreshed for the expanded requirement matrices. Legal and operational review remains required before relying on public policy copy.
- The English visitor boundary rejects Han characters, U+FFFD, and common UTF-8 mojibake patterns in visible text, accessibility names, image alternatives, titles, placeholders, and exported metadata. Browser QA rejects legacy identity, non-English text, blank support fields, overflow, console errors, and page errors.
- Original-resolution evidence inspected: `production-footer-1440x1000.png`, `production-footer-390x844.png`, `production-contact-1440x1000.png`, `production-shipping-1440x1000.png`, `production-returns-1440x1000.png`, `production-privacy-1440x1000.png`, `production-terms-1440x1000.png`, `production-accessibility-1440x1000.png`, `production-cart-1440x1000.png`, `production-checkout-1440x1000.png`, `production-confirmation-1440x1000.png`, and `production-product-1440x1000.png`. No loading, clipping, old-brand, mixed-language, blank-field, or horizontal-overflow state was accepted.
- Fresh static export generated 126/126 pages. The production Playwright journey passed 3/3 against `http://localhost:4173` with the machine-local cached Playwright runner and one worker.

- TDD browser evidence: the route-specific merchant selector first failed RED on Contact because no address field hook existed; the stricter image-health run later reproduced RED on a late visible image. The semantic hook and bounded readiness polling produced GREEN focused desktop runs before the final complete 3/3 run.

## 2026-07-13 Canonical product presentation alignment

Source visual truth:

- `D:\codex-project\web8\qa\screenshots\product-presentation-editorial-grid-source.png` (the approved Editorial Grid direction).
- `C:\Users\app\AppData\Local\Temp\codex-clipboard-ee82918a-ed8e-43ef-a36b-372e7899fa72.png`, `codex-clipboard-3caef268-d2a9-4653-8c3a-cb594c784ab7.png`, and `codex-clipboard-5c0799f0-08cc-43e3-96ac-b763ae2bd1c6.png` (the user-supplied problem states).

Implementation evidence:

- `D:\codex-project\web8\qa\screenshots\production-shop-1440x1000.png` at 1440 x 1000, all-products catalog state.
- `D:\codex-project\web8\qa\screenshots\production-product-1440x1000.png` at a 1440 x 1000 viewport, available product state, full-page capture.
- `D:\codex-project\web8\qa\screenshots\production-product-unavailable-1440x1000.png` at a 1440 x 1000 viewport, unavailable zero-price product state, full-page capture.
- `D:\codex-project\web8\qa\screenshots\production-shop-390x844.png` and `production-product-390x844.png` at 390 x 844, mobile catalog and available product states.

State normalization: the approved direction is a compact category-row concept rather than a pixel-identical production page. Comparison therefore targeted its accepted information hierarchy and alignment rules while retaining the production header, filters, canonical titles, catalog facts, and real imagery. No concept-only `pattern`, availability, price, SKU, or format label was promoted into production.

### Findings

- No actionable P0, P1, or P2 mismatch remains.
- Fonts and typography: the production display and sans families preserve the established mature editorial hierarchy. Product titles wrap naturally without truncation; prices and small uppercase availability labels have distinct optical weight.
- Spacing and layout rhythm: desktop cards share image, metadata, title-start, divider, and purchase-bottom alignment. Detail imagery and product information share a top edge. The 390px grid and detail layout have no horizontal overflow or clipped controls.
- Colors and visual tokens: forest, cream, parchment, muted status copy, and hairline dividers reuse the existing brand tokens. Unavailable presentation is subdued rather than error-styled.
- Image quality and asset fidelity: all visible product images are the existing canonical catalog assets. Square containers use `object-fit: cover` in the catalog and `object-fit: contain` on details; no placeholder, generated, CSS-drawn, or substituted product asset was introduced.
- Copy and content: canonical numeric zero renders as `Free`, not `$0.00`; canonical priced-but-unavailable variants retain their verified price; availability remains a separate status. SKU appears only as `Product reference` and is copied from the selected canonical variant. No visitor-facing non-English copy was added.
- Accessibility and behavior: price and availability are separately readable, unavailable products do not expose a disabled purchase control, available products retain keyboard-operable Quick add/Add to cart controls, reduced-motion behavior remains covered, and console/page error collection is clean in focused browser QA.

### Focused comparison evidence

The source direction and desktop production catalog were opened together at original resolution to inspect the card-title zone, price/status baseline, dividers, and real-image treatment. The user-supplied detail problem state and both desktop/mobile production detail captures were also opened together to inspect image/info alignment, title wrapping, product reference, price, availability, and purchase action. Focused crops were unnecessary because these surfaces were legible at original resolution.

### Comparison history

1. Initial browser assertion: blocked. The first four desktop cards produced two distinct geometry values in the required image/meta/title/purchase alignment loop, confirming the reported row drift.
2. Fix: product cards became equal-height flex columns with a bottom-anchored purchase row; mobile Quick add became an image overlay; detail columns were top-aligned; product media received a quiet neutral stage; commerce state, reference, and unavailable presentation received explicit spacing and hierarchy.
3. Post-fix evidence: focused desktop and mobile Playwright checks passed 2/2, and the added 390px product-detail assertion passed with no horizontal overflow. Original-resolution visual comparison found no remaining P0/P1/P2 issue.
4. Independent review reopened the result with two P2 findings: the square detail stage did not preserve 2:3 source imagery, and the image hover transform lacked a keyboard-focus equivalent. It also identified a 200% zoom coverage gap. Result returned to blocked while these items were addressed.
5. Follow-up fix and evidence: detail media now uses its intrinsic aspect ratio, `:focus-within` mirrors the card hover transform, mobile Quick add has a 44px minimum target, and a 720px CSS viewport validates the 1440px composition at a 200% equivalent layout width. The desktop test first failed RED on the missing focus transform, then passed after the fixes. Revised original-resolution available and unavailable detail captures were opened together with the user reference; no P0/P1/P2 issue remains.

### Primary interactions checked

- Desktop catalog card geometry and canonical Free/available/unavailable presentation.
- Available detail Add to cart and exact canonical variant/SKU propagation.
- Unavailable detail status without a misleading purchase button.
- Mobile filter, cart focus/scroll behavior, catalog geometry, product detail bounds, and reduced-motion behavior.
- Runtime console errors and page errors: none in the focused product checks.

### Implementation checklist

- [x] Keep price, availability, and SKU sourced only from canonical catalog variants.
- [x] Align desktop and mobile catalog cards without fixed-content truncation.
- [x] Align detail media and commerce information at desktop and mobile sizes.
- [x] Preserve English-only copy, real catalog imagery, accessibility, and reduced motion.
- [x] Capture and compare source and implementation evidence at matching review states.

Follow-up polish: no P3 recommendation is necessary for this scope.

final result: passed

## 2026-07-14 Footer payment signature

Source and comparison evidence:

- Approved V4 source: `D:\codex-project\web8\.superpowers\brainstorm\291-1783998006\content\payment-footer-signature-v4.html`.
- Same-canvas review: `D:\codex-project\web8\qa\screenshots\payment-footer-v4-comparison.png`, comparing the approved V4 and production at a 1440 x 1000 review canvas.
- Production desktop: `D:\codex-project\web8\qa\screenshots\production-footer-1440x1000.png`.
- Production mobile: `D:\codex-project\web8\qa\screenshots\production-footer-390x844.png`.

The production footer follows the approved signature direction: Visa, Mastercard, American Express, PayPal, and Apple Pay are rendered as restrained warm-white brand silhouettes directly in the existing copyright band. There are no white tiles, nested panels, borders, links, buttons, hover states, or payment-processing claims. Desktop keeps the marks centered between the copyright and adult-audience line at an 18px maximum mark height. Mobile stacks the existing bottom-band content with the label and marks left-aligned, preserving the footer's established rhythm and avoiding horizontal overflow.

The icon assets come from the pinned `@icons-pack/react-simple-icons` package rather than handwritten SVG or CSS logo approximations. The visual group has one accessible name plus a screen-reader-only list of the five accepted methods; decorative SVGs are hidden from assistive technology and remain outside the tab order.

Focused browser checks cover exactly five SVG marks, no link or button descendants, desktop 16-20px mark heights, 36px maximum widths, mobile horizontal bounds, and the complete accessible method list. The first mobile evidence run exposed a test-positioning issue because scrolling the taller footer into view did not guarantee its bottom band was inside the 844px viewport; the evidence step now scrolls to the document end before applying the same strict bounds assertion. The focused rerun passed and the refreshed original-resolution mobile capture shows the complete bottom band.

No actionable P0, P1, or P2 visual mismatch remains. Publication readiness is unchanged and remains blocked by the internal permissions gate.

Footer payment signature result: passed for display-only presentation; no payment processing capability was added or implied.

## 2026-07-15 Local customer-flow simulation

- Approved direction: architecture A uses one asynchronous `LocalCustomerAdapter` boundary for registration, sign-in, sign-out, three-step password recovery, and Customer Care preparation. The approved visual companion is `.superpowers/brainstorm/1543-1784015055/content/customer-flow-layout.html`.
- State boundary: the customer profile, session, and reset challenge exist only for the current browser session. Customer Care request content is discarded after preparation; only the rendered `CARE-...` reference remains in component state. There is no Recent requests surface or request history.
- Visual result: the production implementation keeps the existing cream and parchment surfaces, forest actions, charcoal copy, apricot focus/status accent, editorial serif headings, square fields, restrained borders, centered auth card, and narrow company-page composition. It introduces no dashboard shell, rounded card system, social sign-in, avatar, history panel, or new icon language.

### Accepted production evidence

- `qa/screenshots/production-account-login-1440x1000.png` — signed-out account access at 1440 x 1000.
- `qa/screenshots/production-account-signed-in-1440x1000.png` — refreshed signed-in profile at 1440 x 1000.
- `qa/screenshots/production-contact-request-1440x1000.png` — one-time `CARE-...` success state at 1440 x 1000.
- `qa/screenshots/production-password-reset-390x844.png` — focused verification step at 390 x 844.

All four files were opened and inspected at their original resolution against the approved companion, the existing auth-card system, and the complete Contact-page evidence. No blank/loading state, clipped field, horizontal overflow, weak focus indicator, inconsistent spacing, rounded/dashboard styling, hidden Customer Care reference, request-history surface, or real-backend implication was accepted. The mobile verification input visibly retains the 3 px apricot focus treatment, and the success capture keeps the `CARE-...` reference and call action within the viewport.

### Interaction, accessibility, and runtime result

- The production journey cleared `sessionStorage`, registered River Stone, restored the signed-in profile after reload, signed out, verified the generic invalid-credential response and focused alert, signed back in, completed all three recovery steps, used the replacement password, and reached a signed-in Customer Care form with editable name/email prefill.
- Customer Care prepared exactly one visible reference, rendered no Recent requests content, and made no external request. Every HTTP(S) browser request remained on the `QA_BASE_URL` origin; all rendered images were complete with positive natural dimensions; collected console and page errors were zero.
- Keyboard/focus checks passed for the first invalid account field, generic sign-in alert, storage-denied account alert, and mobile verification field. The 390 x 844 card remained within horizontal bounds and the document had no horizontal overflow.
- Denied `sessionStorage` access produced the recoverable focused account alert rather than a crash. Reduced-motion remained enabled during customer-flow evidence capture, and the existing reduced-motion production scenario also passed.

### Fresh verification

- Vitest suite: 26/26 test files and 282/282 tests passed, comprising 24 unit/component files under src and 2 script-level audit/generation test files.
- TypeScript: `npm run typecheck` passed.
- Static export: 126/126 pages generated; no route count changed.
- Production browser QA: 4/4 scenarios passed with one worker against `http://127.0.0.1:4204`; the hidden local server was stopped after the run.
- Normal catalog audit: exit 0 for 100 products, with 100 commercial-use permissions still pending.
- Bundle boundary audit: exit 0 across 40 JavaScript chunks. The prior 39-chunk baseline increased by one legitimate customer-flow client split: the 13,492-byte shared auth/customer chunk is used by `/account` and `/register`; no empty chunk, unexpected large duplicate, or internal catalog provenance was found.
- Publication audit: intentionally exited 1 because all 100 commercial-use permissions remain pending.

This is a local, session-only customer-flow simulation. It is not production authentication, a persistent customer account, transactional email, or a real Customer Care/ticketing backend. Commercial-use permission, legal approval, production security/authentication, support ownership and staffing, data-retention/privacy operations, transactional email, and other operational integrations remain unresolved. No payment, order, email, inventory, logistics, deployment, publication, or other business external service was invoked.

Local customer-flow visual and browser result: passed; commercial publication and production customer operations remain blocked.
