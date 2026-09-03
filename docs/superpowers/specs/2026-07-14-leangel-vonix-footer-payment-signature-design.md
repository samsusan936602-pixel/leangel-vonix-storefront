# LEANGEL VONIX Footer Payment Signature Design

Status: Approved visual direction on 2026-07-14

## Goal

Add the merchant-confirmed Visa, Mastercard, American Express, PayPal, and Apple Pay marks to the storefront footer as quiet trust information. The marks must feel native to the existing forest-green footer, remain clearly subordinate to navigation and merchant information, and provide no click or interaction behavior.

## Approved direction

Use the V4 “footer signature” treatment selected in the visual companion:

- Keep the existing five-column footer content and spacing unchanged.
- Reuse the existing copyright row instead of adding a new payment module or increasing footer height.
- Place a compact `Accepted payments` label and the five marks in the center of the copyright row on desktop.
- Render the marks as consistent warm-white monochrome assets at approximately 18–20px visual height with restrained opacity.
- Remove all white tiles, dark nested containers, cards, borders, shadows, links, hover states, buttons, and decorative interaction cues.

## Layout and responsive behavior

Desktop uses a three-part bottom row:

1. Copyright on the left.
2. Payment label and marks in the center.
3. `Creative projects for adults` on the right.

The payment group must not change the current footer navigation grid or create horizontal overflow. At narrow widths, the bottom row stacks vertically. The payment label and marks occupy their own middle line, left-aligned with the other bottom-row content. Marks may wrap only when required, while preserving even gaps and complete visibility.

## Assets

Use independent, production-quality brand assets for Visa, Mastercard, American Express, PayPal, and Apple Pay. Do not crop the supplied reference screenshot in production, generate approximated trademarks, draw logos with CSS, create handwritten SVGs, or substitute text glyphs.

Normalize the supplied assets through presentation styling only: consistent visual height, warm-white monochrome treatment where the official asset permits it, and reduced opacity. Preserve recognizable brand proportions and do not stretch or distort any mark.

## Semantics and accessibility

The payment group is informational and non-interactive:

- No anchor, button, `tabIndex`, click handler, tooltip, or hover animation.
- Use a visible `Accepted payments` label.
- Expose the five accepted names to assistive technology without duplicating noisy announcements.
- Treat purely repeated visible marks as decorative when the accessible name list already communicates the same information.
- Maintain existing footer contrast and reduced-motion behavior.

## Commerce truthfulness

The user confirmed that all five named payment methods are accepted. The footer may state this fact, but it must not imply that the static checkout processes payment directly. Existing order-request copy remains unchanged: checkout prepares a request and Customer Care confirms payment arrangements, availability, and delivery.

## Testing and QA

Add focused RED/GREEN coverage for:

- all five confirmed payment names;
- informational, non-interactive markup;
- preservation of the four existing footer navigation groups and merchant facts;
- no unsupported completed-payment or online-processing claim;
- desktop and mobile horizontal bounds;
- consistent mark sizing and responsive wrapping;
- English-only output and existing forbidden-copy rules.

Refresh the desktop and 390px footer screenshots. Compare both captures against the approved V4 direction and reject white logo tiles, nested dark cards, oversized marks, added footer height, crowding, clipping, or overflow.

## Non-goals

- No payment gateway or wallet integration.
- No checkout, cart, order-request, policy, pricing, catalog, or route changes.
- No clickable payment links or payment-method selection UI.
- No raw catalog, evidence, or product-image changes.
- No staging, commit, push, PR, deployment, or external service action.
