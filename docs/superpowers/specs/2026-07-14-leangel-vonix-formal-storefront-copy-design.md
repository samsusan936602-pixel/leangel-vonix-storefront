# LEANGEL VONIX Formal Storefront Copy Design

Status: Approved on 2026-07-14

## Goal

Present every visitor-facing surface as a finished LEANGEL VONIX commerce experience. Public copy must not describe the site as browsing-only, browser-local, a demo, a prototype, frontend-only, unable to accept orders or payments, or dependent on a future commerce connection.

## Approved voice

- Use direct, composed retail language: shop, order, checkout, payment, delivery, returns, customer care.
- Describe the company, catalog, order-request checkout, policies, and support as established customer services.
- Keep claims bounded: do not name an unverified payment brand, carrier, tracking system, email event, inventory reservation, guaranteed delivery date, or completed fulfillment event.
- Keep merchant facts, service area, return window, prices, variants, and shipping calculation sourced from existing canonical configuration and commerce logic.

## Visitor surfaces

The rewrite covers Privacy, Terms, Shipping, Returns, FAQ, homepage, customer care, privacy choices, accessibility, 404 actions, cart/checkout, and the order-request acknowledgement. Incidental phrases such as “browse” may remain only when they are ordinary navigation verbs; they must not imply that shopping or checkout is unavailable.

## Public and internal boundaries

Visitor pages use formal commerce language. Internal rights, license, publication, and operational audits remain unchanged and fail closed. The rewrite does not expose `scraped-pending-license`, legal-review notes, or launch-block language to visitors, and it does not alter raw catalog/evidence/image files.

## Policy structure

- Privacy explains information used to prepare order requests and support Customer Care follow-up, plus legal compliance, retention, security, and privacy requests in conventional policy language.
- Terms describe account-free shopping, order-request preparation, explicit Customer Care acceptance, pricing, payment arrangements, acceptable use, third-party services, disclaimers, and governing law.
- Shipping states the United States service area, Ground shipping charge/free threshold, address responsibilities, delivery issues, and delay/cancellation handling.
- Returns states authorization, condition requirements, damaged/incorrect goods, return shipping, and refund destination without “real payment” caveats.
- FAQ answers shopping, variants, currency/payment, cart continuity, delivery, returns, and contact questions as normal customer service.

## Testing

Visitor-copy tests reject browsing-only and implementation-disclosure phrases across rendered pages, policy content, accessibility names, metadata, and browser QA. Policy tests assert the formal order/payment/shipping/refund concepts. Existing catalog, cart, checkout, merchant-fact, English-only, accessibility, typecheck, build, bundle audit, and publication audit gates remain required.

## Non-goals

This change does not add a payment gateway, server order API, customer accounts, transactional email, carrier integration, inventory service, deployment, or external service action.

## Order-request boundary

Checkout validates the entered contact and delivery details, reconciles the canonical cart, and prepares a short-lived order-request reference. It does not clear the cart, persist a confirmation, or state that an order, payment, reservation, shipment, email, or fulfillment event occurred. The visitor is directed to call Customer Care, and an order exists only after Customer Care explicitly confirms availability, payment arrangements, and delivery.
