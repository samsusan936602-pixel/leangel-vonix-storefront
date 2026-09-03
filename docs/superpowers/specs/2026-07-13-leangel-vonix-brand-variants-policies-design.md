# LEANGEL VONIX Brand, Variants, and Policies Design

## Goal

Convert the existing Quiet Nature Studio storefront into an English-only LEANGEL VONIX storefront with verified product-variant selection, a complete footer and customer-service structure, and U.S./Colorado-oriented public policies suitable for professional review.

The implementation remains frontend-only and does not connect payment, order, inventory, email, logistics, CMS, analytics, or advertising services. Public copy must describe only behavior the site and business can support. Legal and operational review remains necessary before relying on the policies as final legal advice.

## Approved Merchant Context

- Public brand: `LEANGEL VONIX`.
- Legal entity: `LEANGEL VONIX INC`.
- Entity form: Corporation.
- Jurisdiction: Colorado.
- Public mailing address: `909 Nocturne Dr, Salt Lake City, UT 84116, United States`.
- Public phone: `654-654-9889`.
- Support email: not provided; omit the field from public pages.
- Published support hours: none.
- Launch sales and shipping region: United States only.
- Return request window: 7 calendar days after delivery.
- Change-of-mind eligibility: unused, unopened, and in original condition.
- Change-of-mind return shipping: paid by the customer.
- Verified damaged, defective, or incorrect items: handled at LEANGEL VONIX's cost.

Do not store or expose driver-license information, banking information, entity identifiers, or other internal identity evidence in application code, visitor pages, metadata, screenshots, or test fixtures.

## English-Only Boundary

Every visitor-facing string must be English, including:

- Navigation, headings, buttons, labels, errors, live-region announcements, and empty states.
- Product titles displayed from the catalog, variant labels, attribute labels, prices, and availability.
- Cart, checkout, confirmation, footer, service pages, policies, metadata, structured data, accessibility names, and screenshot states.
- Punctuation and separators.

Remove the old brand, Chinese text, encoding artifacts, mojibake, and mixed-language punctuation from visitor surfaces. Known examples such as `路` must be replaced with correct English punctuation or semantic layout.

Tests may contain non-English samples only when explicitly proving that the visitor boundary rejects or detects them. Internal source/audit evidence remains unchanged.

## Centralized Merchant Configuration

Create one typed merchant configuration module that owns public operational facts:

- Brand and legal entity names.
- Mailing address.
- Public phone.
- Optional support email and support hours.
- Service countries.
- Return window and return-shipping responsibility.
- Policy effective date.

Footer, Contact, FAQ, Shipping, Returns, Privacy, Terms, Accessibility, metadata, and any structured data consume this module. Public components omit optional unset fields instead of rendering blank values, placeholder text, or development instructions.

Business facts must not be duplicated as free-form constants across pages.

## Brand Migration

Replace Quiet Nature Studio with LEANGEL VONIX across all visitor-facing surfaces:

- Header wordmark and accessible home label.
- Footer identity and copyright.
- Page titles, metadata templates, and descriptions.
- Checkout and confirmation branding.
- Browser screenshot states and QA assertions.
- Policy and service-page identity.
- Local storage/session storage keys and browser-session order prefixes where migration can be performed safely.

Preserve the existing mature botanical palette, editorial typography, product photography, adult-oriented tone, spacing system, and component composition. This phase does not redesign the visual system or generate new assets.

## Product Variant Model

### Source-of-Truth Rule

Variant selectors render only verified catalog variants. Do not invent color, size, material, format, image, stock, or price options.

Single-default-variant products render no selector.

### Variant Data

Each variant retains:

- Stable id and SKU.
- Verified title.
- Price and currency.
- Selected-option attributes.
- Availability.

Structured selected options may include verified attributes such as Color, Size, Material, or Format. Option names and values come directly from catalog data.

### Detail-Page Selection

- Show an `Options` section when two or more verified variants exist, or when one verified variant has meaningful non-default options.
- Group controls by verified option name when complete combinations can be derived safely.
- Otherwise render a clear list of complete variant choices.
- Selecting a variant updates price, availability, selected state, and cart payload.
- Available choices are keyboard-operable and expose pressed/selected state.
- Verified unavailable options remain visible but disabled.
- The Add to Cart action uses the exact selected canonical variant.

### Collection and Cart Consistency

- Product cards display and add the active-currency default purchasable variant.
- Unavailable products remain visible with an `Unavailable` state and no purchase action.
- Cart lines preserve the exact canonical variant id, SKU context, title, price, and currency.
- Hydration and checkout revalidate cart lines against the current catalog.
- A stale, removed, unavailable, tampered, or wrong-currency variant cannot reach confirmation.

## Footer Information Architecture

Expand the footer into four groups.

### Shop

- All Products.
- Crochet.
- Embroidery.
- Painting.
- Clay Craft.
- Bookbinding.

### Customer Care

- Contact.
- Frequently Asked Questions.
- Shipping Policy.
- Returns and Refunds.
- Accessibility Statement.

### Legal

- Privacy Policy.
- Terms of Use.

### Company

- About LEANGEL VONIX.
- LEANGEL VONIX INC.
- Public mailing address.
- Public phone.
- United States service scope.

The footer omits support email and hours while unset. It must not show empty labels, `coming soon`, development notes, or pre-launch language.

## Contact Page

The Contact page provides:

- LEANGEL VONIX INC identity.
- Public mailing address.
- Public phone with a `tel:` link.
- Customer-care topics that can be handled by phone: product questions, order questions, returns, damaged/incorrect items, privacy requests, and accessibility feedback.
- A concise instruction to have relevant order or product details available when calling.

Do not render an email field, contact form, response-time promise, or support-hours promise.

## Shipping Policy

The public Shipping Policy must state:

- Shipping is limited to valid United States delivery addresses.
- Available shipping methods and charges are presented during checkout when supported.
- Delivery dates are estimates unless expressly guaranteed.
- Customers are responsible for accurate delivery information.
- The process for address changes or cancellation requests before fulfillment.
- Treatment of carrier delays, lost packages, visibly damaged packages, and incorrect deliveries.
- LEANGEL VONIX will follow applicable delay, cancellation, and refund obligations.

Do not publish unsupported free-shipping, processing-time, carrier, or fixed-delivery claims.

FTC guidance states that online sellers need a reasonable basis for advertised shipping times and must obtain consent to qualifying delays or provide refunds when promised timing cannot be met. Reference: [FTC Mail, Internet, or Telephone Order Merchandise Rule](https://www.ftc.gov/legal-library/browse/rules/mail-internet-or-telephone-order-merchandise-rule) and [FTC business guide](https://www.ftc.gov/business-guidance/resources/business-guide-ftcs-mail-internet-or-telephone-order-merchandise-rule).

## Returns and Refunds Policy

The public policy states:

- A return request must be made within 7 calendar days after delivery.
- Change-of-mind items must be unused, unopened, and in original condition.
- Customers pay change-of-mind return shipping.
- Items returned without authorization, after the window, opened, used, altered, damaged after delivery, or missing original contents may be rejected.
- Verified damaged, defective, or incorrect items are handled at LEANGEL VONIX's cost.
- Customers request authorization by calling the published phone number.
- Customers should retain order and shipment information and may be asked for photographs for damage/incorrect-item review.
- Approved refunds use the original payment method when a real payment service exists.
- Inspection and processing are explained without an unverified completion-time promise.
- Original shipping charges are addressed accurately for change-of-mind and merchant-error cases.

The policy must not claim a live return portal, email workflow, instant refund, or fixed refund timing that does not exist.

## Privacy Policy

The Privacy Policy identifies LEANGEL VONIX INC and describes current data behavior:

- Catalog browsing without an account.
- Browser-local cart and minimal confirmation storage.
- Checkout fields entered in the browser.
- Whether any data is transmitted to a server or external provider; the policy must match the actual implementation.
- Essential browser storage and cookies, if used.
- Security limitations and safe handling expectations.
- Retention and deletion of browser-local state.
- No advertising, analytics, targeted advertising, or sale of personal data unless implementation evidence proves otherwise.
- Children's privacy and the adult-oriented service.
- Policy update method and effective date.
- Phone and mailing address for privacy requests.
- Colorado consumer rights where applicable, without claiming the Colorado Privacy Act applies when statutory thresholds or processing conditions are not established.

The Colorado Attorney General states that the Colorado Privacy Act applies based on Colorado targeting/business activity and processing thresholds, and requires specific consent and opt-out behavior in applicable circumstances. Reference: [Colorado Privacy Act](https://coag.gov/resources/colorado-privacy-act/).

## Terms of Use

Terms cover:

- Legal entity and site ownership.
- Adult/general-audience eligibility.
- Permitted site use and prohibited conduct.
- Catalog information, pricing, currencies, variant availability, and correction of errors.
- Cart and frontend order-review behavior.
- The point at which a real order would be accepted when external commerce is later connected.
- Intellectual property and third-party content/links.
- Disclaimers and limitations written in readable language.
- Governing law and jurisdiction based on the confirmed Colorado incorporation, subject to counsel review.
- Policy changes and verified contact methods.

Do not add subscription, auto-renewal, review, loyalty, gift-card, arbitration, payment, or marketing-consent terms for features that do not exist.

## Accessibility Statement

The Accessibility Statement provides:

- A commitment to accessible use.
- Keyboard navigation, visible focus, zoom/reflow, reduced motion, semantic structure, labels, error feedback, and alternative-text practices.
- A phone and mailing method for reporting barriers.
- The information helpful in a report: page, feature, device/browser, and problem encountered.
- No unsupported conformance certification or guaranteed response time.

DOJ guidance explains that businesses open to the public must provide accessible online goods and services, and recommends keyboard access, labels, error feedback, contrast, zoom, headings, manual testing, and a way to report barriers. Reference: [ADA web accessibility guidance](https://www.ada.gov/resources/web-guidance/).

## FAQ

FAQ answers must remain synchronized with merchant settings and implemented features. Cover:

- Intended adult audience.
- United States shipping region.
- Product availability and verified variant choices.
- Currency display.
- Cart persistence on the device.
- How to request a return within 7 days.
- Change-of-mind and damaged/incorrect-item responsibility.
- How to contact LEANGEL VONIX.
- How to report an accessibility problem.

Do not claim support email, hours, payment capture, live inventory synchronization, carrier tracking, account service, reviews, or guaranteed delivery.

## Metadata and Structured Data

- Use LEANGEL VONIX in default titles, templates, descriptions, accessible names, and social metadata that exists.
- Do not emit merchant address or phone into structured data unless the schema is complete and factually appropriate.
- Do not add Product Offer, availability, shipping, returns, or Organization structured data that would imply external commercial operations not present in the frontend.
- Ensure each page has one English title and coherent description.

## Error Handling

- Missing optional merchant fields are omitted.
- Invalid configuration fails tests/build rather than rendering contradictory public content.
- Variant selection falls back only to a canonical purchasable default.
- Unavailable or malformed variants cannot be added.
- Unknown policy values are never filled with guessed copy.
- Broken footer links fail automated route tests.
- English-only checks report the route/component and offending text.

## Testing Strategy

Strict TDD applies to all behavior changes.

### Unit and Component Tests

- Merchant configuration validation and omission of unset optional fields.
- Old-brand and English-only rendered boundaries.
- Mojibake and non-English visitor-text detection.
- Verified multi-variant selection, price changes, unavailable options, keyboard behavior, and canonical cart identity.
- Single-default-variant selector omission.
- Footer group content and route targets.
- Shared merchant facts across Contact, FAQ, Shipping, Returns, Privacy, Terms, and Accessibility.
- Seven-day return-window consistency.
- United States-only consistency.
- Absence of email and support-hours placeholders.
- Absence of unsupported operational or legal claims.

### Browser QA

- Every footer link resolves successfully.
- Product variants can be selected by mouse and keyboard; price and cart line update consistently.
- Desktop and mobile footer layouts have no clipping or overflow.
- Contact and all policy pages render correct public facts.
- Old brand, Chinese text, mojibake, blank placeholders, console errors, and page errors are absent.
- Cart, checkout, and confirmation remain functional after the brand/config migration.

### Final Gates

- Full `npm test` passes.
- `npm run typecheck` passes.
- `npm run build` succeeds with the expected 126 static pages unless a documented route-count change explains the difference.
- Fresh desktop/mobile screenshots are captured and inspected.
- Final code review has no unresolved Critical or Important finding.
- All changes remain local unless the user separately authorizes a push or pull request.

## Acceptance Criteria

- Every public surface is English-only and uses LEANGEL VONIX branding.
- LEANGEL VONIX INC, mailing address, phone, U.S. service scope, and 7-day return rules are consistent wherever relevant.
- Unset email and support hours never render as blanks or placeholders.
- Verified variants are selectable and cart-consistent; unverified variants are not invented.
- Footer information architecture and every linked page are complete and functional.
- Shipping, returns, privacy, terms, accessibility, contact, and FAQ content is accurate for current site behavior and approved merchant facts.
- No internal identity evidence, banking data, driver-license data, audit state, or sourcing metadata reaches public output.
- No unsupported payment, order, inventory, email, tracking, delivery, refund-speed, review, sustainability, or conformance claim is introduced.
- Automated, build, browser, and final-review gates pass before completion is claimed.
