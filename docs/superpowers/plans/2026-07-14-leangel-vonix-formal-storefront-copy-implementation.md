# LEANGEL VONIX Formal Storefront Copy Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove every visitor-facing implementation disclaimer and browsing-only qualifier, replacing them with formal LEANGEL VONIX commerce language.

**Architecture:** Keep all structured policy and FAQ copy in `src/content/policies.ts`, keep page-specific copy in its existing route, and enforce the boundary through centralized visitor-copy and policy tests. Internal rights/publication auditing remains separate and unchanged.

**Tech Stack:** Next.js 15, React 19, TypeScript, Vitest, Testing Library, Playwright.

---

Current instructions prohibit staging and commits, so this plan intentionally contains no Git mutation steps.

### Task 1: Establish the formal-copy regression boundary

**Files:**
- Modify: `src/lib/visitor-copy.test.ts`
- Modify: `src/content/policies.test.ts`
- Modify: `qa/production-storefront.spec.js`

- [ ] **Step 1: Add failing visitor-copy assertions**

Extend the forbidden visitor-language expression with implementation disclosures:

```ts
const implementationDisclosure = /browser-local|local browser-session|local checkout|does not accept (?:orders|payments)|does not (?:accept|process) payments|no external checkout|future order acceptance|provided for browsing|use of this frontend|current website experience/i;
```

Render every visitor route already covered by the suite and assert that visible text, accessibility names, metadata, policy content, and FAQ content do not match it.

- [ ] **Step 2: Add failing formal-policy assertions**

Require Privacy to describe order handling and data rights, Terms to describe order submission/acceptance and payment authorization, Shipping to describe Ground delivery charges and service area, Returns to describe refunds to the original payment method, and FAQ to answer payment and delivery questions without implementation caveats.

- [ ] **Step 3: Run RED tests**

Run:

```powershell
npx vitest run src/lib/visitor-copy.test.ts src/content/policies.test.ts
```

Expected: failure on existing `browser-local`, `does not accept orders or payments`, `local checkout`, and related public text.

### Task 2: Rewrite structured policies and FAQ

**Files:**
- Modify: `src/content/policies.ts`
- Test: `src/content/policies.test.ts`
- Test: `src/lib/visitor-copy.test.ts`

- [ ] **Step 1: Rewrite Privacy**

Use formal sections for information collected, purposes, sharing, retention, security, Colorado privacy rights, children, updates, and contact. Describe order/contact/delivery data without storage-engine implementation details.

- [x] **Step 2: Rewrite Terms**

Replace implementation disclosures with formal order-request terms. State that checkout prepares an order request, prices are shown before preparation, and no accepted order exists until Customer Care explicitly confirms availability, payment arrangements, and delivery.

- [ ] **Step 3: Rewrite Shipping, Returns, and FAQ**

State the configured Ground charge and free-shipping threshold as checkout terms, remove “browser-local” and “future accepted order”, state approved refunds return to the original payment method, and answer currency/payment/cart questions in standard retail language.

- [ ] **Step 4: Run focused GREEN tests**

Run:

```powershell
npx vitest run src/lib/visitor-copy.test.ts src/content/policies.test.ts src/config/merchant.test.ts src/lib/checkout.test.ts
```

Expected: all focused tests pass.

### Task 3: Rewrite route and checkout copy

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/app/account/page.tsx`
- Modify: `src/app/forgot-password/page.tsx`
- Modify: `src/app/privacy-choices/page.tsx`
- Modify: `src/app/accessibility/page.tsx`
- Modify: `src/app/not-found.tsx`
- Modify: `src/components/checkout-form.tsx`
- Modify: `src/components/checkout-form.test.tsx`

- [x] **Step 1: Replace passive navigation copy**

Use formal shopping and Customer Care language where the old copy centers browsing, exploration, or unsupported account management.

- [x] **Step 2: Formalize the order-request acknowledgement**

Render `Order request ready`, a short-lived `LVX-` request identifier, item count, and total. Direct the visitor to call Customer Care to confirm availability, payment, and delivery. Do not clear the cart, persist the acknowledgement, or claim order acceptance, payment, email, inventory, shipment, or fulfillment.

- [x] **Step 3: Update component assertions**

Assert the formal request heading, Customer Care call action, exact canonical totals, retained cart, discarded legacy confirmation state, and absence of transaction or implementation-disclosure claims.

- [ ] **Step 4: Run route/component tests**

Run:

```powershell
npx vitest run src/components/checkout-form.test.tsx src/lib/visitor-copy.test.ts
```

Expected: all tests pass.

### Task 4: Verify the production visitor boundary

**Files:**
- Modify: `design-qa.md`
- Test: `qa/production-storefront.spec.js`

- [ ] **Step 1: Run full static checks**

Run `npm test`, `npm run typecheck`, `npm run build`, `npm run catalog:audit`, `npm run catalog:audit:bundle`, and `git diff --check`. Expect all to exit 0 and the build to remain 126/126 pages.

- [ ] **Step 2: Confirm the intentional publication blocker**

Run `npm run catalog:audit:publication`. Expect exit 1 while permission records remain pending; do not change public copy to expose this internal status.

- [ ] **Step 3: Run browser QA**

Serve the fresh `out` directory locally and run `qa/production-storefront.spec.js`. Expect 3/3 scenarios, zero forbidden visitor disclosures, zero console/page errors, and no overflow.

- [ ] **Step 4: Inspect policy evidence**

Open the refreshed Shipping, Terms, Privacy, Returns, FAQ, Checkout, and Confirmation screenshots at original resolution. Reject any capture containing implementation caveats or unfinished-store language.

- [ ] **Step 5: Record results**

Append the formal-copy scope, screenshots, exact gate counts, and continuing internal permission/legal/operations blockers to `design-qa.md` without claiming commercial launch readiness.
