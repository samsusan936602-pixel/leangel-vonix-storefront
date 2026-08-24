# LEANGEL VONIX Merchant Price Overrides Design

## Goal

Apply the merchant-approved price of `$9.90 USD` to all 15 canonical variants whose sourced amount is currently zero, while preserving every existing SKU, variant ID, availability flag, source record, image, and licensing field.

## Approved Scope

- Cover all 15 zero-amount USD variants: 9 available and 6 unavailable.
- Change the effective storefront amount from `0` to `9.90` USD.
- Preserve the existing unique `PAT` SKUs exactly. The affected range is `PAT0932`, `PAT0974`, `PAT1188`, `PAT1191`, `PAT1872S` through `PAT1877S`, `PAT2067` through `PAT2069`, `PAT2087`, and `PAT2088`.
- Preserve the existing variant IDs, product handles, option data, and availability values.
- Available affected variants remain addable at `$9.90`; unavailable affected variants display `$9.90` plus `Currently unavailable` and expose no purchase action.

## Evidence Boundary

`src/data/real-catalog.json` remains unchanged as the scraped source and rights evidence. Its `scraped-pending-license` status, source URLs, fetched timestamps, raw amounts, and other sourcing fields are not rewritten.

The merchant instruction recorded in this design is a separate commercial catalog decision. A dedicated typed override module will become part of the effective canonical storefront projection. This keeps scraped evidence distinguishable from merchant-approved selling data.

## Architecture

Create `src/config/catalog-overrides.ts` containing an explicit immutable mapping from the 15 existing canonical variant IDs to their expected existing SKU and `{ amount: 9.9, currencyCode: "USD" }`. Recording the SKU beside the override lets initialization reject an accidental mismatch without replacing or generating any SKU.

`src/lib/catalog.ts` will:

1. Load the unmodified sourced catalog.
2. Validate that every configured override references exactly one existing variant.
3. Validate that the existing SKU and variant identity remain unchanged.
4. Project each product through the existing public catalog boundary.
5. Replace only the effective price for mapped variants.

No display component will contain a special `$9.90` rule. Product cards, details, cart, checkout, and browser-local confirmation continue to consume the effective canonical variants through the existing catalog and cart reconciliation paths.

## Failure Handling

- Unknown or duplicate override variant IDs fail catalog initialization.
- Invalid, negative, non-finite, or non-USD override values fail catalog initialization.
- The override count must remain exactly 15 for this approved change.
- No override may add a variant, alter a SKU, change availability, or change selected options.
- The shared price formatter retains support for a future verified zero amount; it is not hard-coded to translate every zero to `$9.90`.

## Testing

Strict TDD applies.

- Add catalog tests that first fail while the 15 effective prices remain zero.
- Assert that exactly 15 configured variants resolve to `9.90 USD`.
- Assert all affected SKUs, IDs, handles, and availability flags match the sourced records.
- Assert no unknown override key exists and no non-target variant price changes.
- Preserve the shared formatter tests for true zero values.
- Update production browser assertions so the affected catalog cards display `$9.90`, never `Free`, and unavailable affected products remain non-purchasable.
- Re-run full tests, typecheck, static build, desktop/mobile/reduced-motion browser QA, screenshot comparison, and independent review.

## Non-Goals

- Replacing or inventing SKUs.
- Editing raw scraped evidence or licensing status.
- Changing stock, availability, variants, materials, images, claims, or product format.
- Currency conversion.
- Adding payment, inventory, order, email, carrier, shipping, or fulfillment side effects.
- Commit, merge, push, pull request, deployment, or external service changes.

## Launch Boundary

Catalog rights remain `scraped-pending-license`; this price decision does not grant publication rights. Commercial publication remains blocked until permissions are recorded. Legal and operational review remain required before public launch.

## Acceptance Criteria

- All and only the 15 previously zero-priced canonical variants resolve to `$9.90 USD` in the effective storefront catalog.
- All 15 existing `PAT` SKUs and variant IDs remain exact and unique.
- The 9 available variants remain purchasable and the 6 unavailable variants remain non-purchasable.
- Raw catalog and sourcing evidence remain byte-for-byte unchanged.
- Cart and checkout continue to preserve and revalidate canonical variant IDs, SKUs, prices, and currencies.
- Visitor-facing content remains English-only and all existing brand, policy, footer, accessibility, reduced-motion, and browser-local commerce requirements remain intact.
