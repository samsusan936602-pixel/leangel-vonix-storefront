# LEANGEL VONIX Footer Payment Signature Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add five confirmed, non-interactive payment marks to the existing copyright row using the approved low-contrast V4 footer-signature treatment.

**Architecture:** Create a focused `PaymentMarks` presentational component backed by brand components from `@icons-pack/react-simple-icons`, then compose it into the existing footer bottom row. Keep all payment semantics informational, preserve the four navigation groups and merchant facts, and isolate visual behavior in footer-specific CSS with desktop and mobile geometry checks.

**Tech Stack:** Next.js 15, React 19, TypeScript, `@icons-pack/react-simple-icons` 13.13.0, Vitest, Testing Library, Playwright.

---

Current instructions prohibit staging and commits, so this plan intentionally contains no `git add`, commit, push, PR, deployment, or cleanup steps.

### Task 1: Establish the payment-signature regression boundary

**Files:**
- Create: `src/components/payment-marks.test.tsx`
- Modify: `src/lib/visitor-copy.test.ts`
- Modify: `qa/production-storefront.spec.js`

- [ ] **Step 1: Write the focused failing component test**

Create `src/components/payment-marks.test.tsx`:

```tsx
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import * as React from "react";
import { PaymentMarks } from "./payment-marks";

Object.assign(globalThis, { React });
afterEach(cleanup);

describe("PaymentMarks", () => {
  it("lists the five confirmed payment methods without interaction", () => {
    const { container } = render(<PaymentMarks />);
    const group = screen.getByRole("group", { name: "Accepted payments" });

    expect(group).toHaveTextContent("Visa, Mastercard, American Express, PayPal, and Apple Pay");
    expect(within(group).queryAllByRole("link")).toHaveLength(0);
    expect(within(group).queryAllByRole("button")).toHaveLength(0);
    expect(group).not.toHaveAttribute("tabindex");
    expect(container.querySelectorAll("svg")).toHaveLength(5);
    for (const mark of container.querySelectorAll("svg")) {
      expect(mark).toHaveAttribute("aria-hidden", "true");
    }
  });
});
```

- [ ] **Step 2: Extend the footer preservation test before implementation**

In `src/lib/visitor-copy.test.ts`, extend `provides complete footer navigation and only configured contact details` after the existing four-group assertion:

```tsx
const payments = screen.getByRole("group", { name: "Accepted payments" });
expect(payments).toHaveTextContent("Visa, Mastercard, American Express, PayPal, and Apple Pay");
expect(within(payments).queryByRole("link")).not.toBeInTheDocument();
expect(within(payments).queryByRole("button")).not.toBeInTheDocument();
expect(payments.textContent).not.toMatch(/pay now|payment processed|payment authorized|online payment/i);
```

Do not change the existing expected Shop, Customer Care, Legal, or Company group membership.

- [ ] **Step 3: Add browser assertions before implementation**

In the desktop footer block of `qa/production-storefront.spec.js`, insert before the desktop footer screenshot:

```js
const paymentGroup = footer.getByRole("group", { name: "Accepted payments" });
await expect(paymentGroup).toBeVisible();
await expect(paymentGroup.locator("svg")).toHaveCount(5);
await expect(paymentGroup.getByRole("link")).toHaveCount(0);
await expect(paymentGroup.getByRole("button")).toHaveCount(0);
await expect(paymentGroup).toContainText("Visa, Mastercard, American Express, PayPal, and Apple Pay");
const desktopMarkBoxes = await paymentGroup.locator("svg").evaluateAll((marks) => marks.map((mark) => {
  const box = mark.getBoundingClientRect();
  return { width: box.width, height: box.height };
}));
for (const box of desktopMarkBoxes) {
  expect(box.height).toBeGreaterThanOrEqual(16);
  expect(box.height).toBeLessThanOrEqual(20);
  expect(box.width).toBeLessThanOrEqual(36);
}
await expectHorizontalBounds(page, paymentGroup);
```

In the mobile footer block, insert before `production-footer-390x844.png`:

```js
const mobilePaymentGroup = footer.getByRole("group", { name: "Accepted payments" });
await expect(mobilePaymentGroup).toBeVisible();
await expect(mobilePaymentGroup.locator("svg")).toHaveCount(5);
await expectHorizontalBounds(page, mobilePaymentGroup);
await expectWithinViewport(page, mobilePaymentGroup);
```

- [ ] **Step 4: Run RED tests**

Run:

```powershell
npx vitest run src/components/payment-marks.test.tsx src/lib/visitor-copy.test.ts --pool=forks --maxWorkers=1
```

Expected: FAIL because `PaymentMarks` does not exist and the footer has no `Accepted payments` group.

Run the current browser suite against the current export:

```powershell
$env:QA_BASE_URL='http://localhost:4201'
$env:NODE_PATH='C:\Users\app\AppData\Local\npm-cache\_npx\420ff84f11983ee5\node_modules'
& 'D:\Program Files\nodejs\node.exe' 'C:\Users\app\AppData\Local\npm-cache\_npx\420ff84f11983ee5\node_modules\@playwright\test\cli.js' test qa/production-storefront.spec.js --workers=1
```

Expected: desktop and mobile footer assertions fail because the payment group is absent.

### Task 2: Implement the non-interactive payment component

**Files:**
- Modify: `package.json`
- Modify: `pnpm-lock.yaml`
- Create: `src/components/payment-marks.tsx`
- Test: `src/components/payment-marks.test.tsx`

- [ ] **Step 1: Add the pinned brand-component dependency**

Run:

```powershell
pnpm add @icons-pack/react-simple-icons@13.13.0
```

Expected: `package.json` and `pnpm-lock.yaml` add only `@icons-pack/react-simple-icons` and its resolved metadata. Do not add a second lockfile.

Before using the icons, inspect the installed Simple Icons metadata and linked brand guidelines for `visa`, `mastercard`, `americanexpress`, `paypal`, and `applepay`. If any mark prohibits the approved monochrome accepted-payment treatment, stop and request compliant merchant-supplied assets instead of altering or approximating the mark.

- [ ] **Step 2: Create the presentational component**

Create `src/components/payment-marks.tsx`:

```tsx
import {
  SiAmericanexpress,
  SiApplepay,
  SiMastercard,
  SiPaypal,
  SiVisa,
} from "@icons-pack/react-simple-icons";

const paymentNames = "Visa, Mastercard, American Express, PayPal, and Apple Pay";

export function PaymentMarks() {
  return <div className="footer-payments" role="group" aria-labelledby="footer-payments-label">
    <span id="footer-payments-label" className="footer-payments-label">Accepted payments</span>
    <span className="sr-only">{paymentNames}</span>
    <span className="footer-payment-marks" aria-hidden="true">
      <SiVisa className="footer-payment-mark footer-payment-mark-visa" title="" aria-hidden="true" focusable="false" />
      <SiMastercard className="footer-payment-mark footer-payment-mark-mastercard" title="" aria-hidden="true" focusable="false" />
      <SiAmericanexpress className="footer-payment-mark footer-payment-mark-amex" title="" aria-hidden="true" focusable="false" />
      <SiPaypal className="footer-payment-mark footer-payment-mark-paypal" title="" aria-hidden="true" focusable="false" />
      <SiApplepay className="footer-payment-mark footer-payment-mark-applepay" title="" aria-hidden="true" focusable="false" />
    </span>
  </div>;
}
```

Do not add client directives, state, handlers, links, buttons, tab stops, wallet APIs, checkout integration, or payment-selection behavior.

- [ ] **Step 3: Run the focused component GREEN test**

Run:

```powershell
npx vitest run src/components/payment-marks.test.tsx --pool=forks --maxWorkers=1
```

Expected: 1 file and 1 test pass. If TypeScript reports a component-name mismatch, inspect the installed package exports and correct only the import identifier while preserving the five exact brands.

### Task 3: Compose and style the approved footer signature

**Files:**
- Modify: `src/components/footer.tsx`
- Modify: `src/app/globals.css`
- Test: `src/lib/visitor-copy.test.ts`
- Test: `qa/production-storefront.spec.js`

- [ ] **Step 1: Integrate `PaymentMarks` into the existing bottom row**

Add the import to `src/components/footer.tsx`:

```tsx
import { PaymentMarks } from "@/components/payment-marks";
```

Replace only the current footer-bottom expression:

```tsx
<div className="footer-bottom">
  <span>{"\u00A9"} 2026 {merchant.brandName}</span>
  <PaymentMarks />
  <span className="footer-audience">Creative projects for adults</span>
</div>
```

Do not change `.footer-main`, footer navigation labels or links, company details, legal identity, address, phone, or United States scope.

- [ ] **Step 2: Apply the V4 footer-signature styling**

In `src/app/globals.css`, replace the current `.footer-bottom` declaration and add the payment styles:

```css
.footer-bottom{
  border-top:1px solid rgba(255,255,255,.16);
  padding:19px 4.2vw;
  display:grid;
  grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);
  align-items:center;
  gap:28px;
  font-size:9px;
  letter-spacing:.05em;
}
.footer-audience{text-align:right}
.footer-payments{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:15px;
  min-width:0;
  color:rgba(246,241,231,.62);
}
.footer-payments-label{
  flex:0 0 auto;
  text-transform:uppercase;
  font-size:8px;
  font-weight:700;
  letter-spacing:.14em;
}
.footer-payment-marks{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:12px;
  min-width:0;
  color:rgba(246,241,231,.62);
}
.footer-payment-mark{
  display:block;
  height:18px;
  max-height:18px;
  opacity:.68;
}
.footer-payment-mark-visa{width:32px}
.footer-payment-mark-mastercard{width:25px}
.footer-payment-mark-amex{width:20px}
.footer-payment-mark-paypal{width:18px}
.footer-payment-mark-applepay{width:31px}
```

Replace the existing mobile `.footer-bottom` override inside `@media(max-width:640px)` with:

```css
.footer-bottom{
  padding:18px 22px;
  grid-template-columns:1fr;
  justify-items:start;
  gap:12px;
}
.footer-audience{text-align:left}
.footer-payments{
  width:100%;
  align-items:flex-start;
  justify-content:flex-start;
  flex-direction:column;
  gap:9px;
}
.footer-payment-marks{
  justify-content:flex-start;
  flex-wrap:wrap;
  gap:10px;
}
```

Do not add a background, tile, card, extra border, shadow, radius, hover rule, transition, or animation to the payment group or marks.

- [ ] **Step 3: Run focused GREEN tests**

Run:

```powershell
npx vitest run src/components/payment-marks.test.tsx src/lib/visitor-copy.test.ts --pool=forks --maxWorkers=1
npm run typecheck
```

Expected: both test files pass and TypeScript exits 0. The visitor test must still report exactly four footer navigation groups.

### Task 4: Verify responsive production evidence and protected boundaries

**Files:**
- Modify: `design-qa.md`
- Refresh: `qa/screenshots/production-footer-1440x1000.png`
- Refresh: `qa/screenshots/production-footer-390x844.png`

- [ ] **Step 1: Build the fresh static export**

Run:

```powershell
npm run build
```

Expected: 126/126 static pages and the catalog bundle boundary passes across 39 JavaScript chunks unless an intentional route or chunk change is documented. The payment icon package must not introduce catalog provenance into public chunks.

- [ ] **Step 2: Run the browser suite against the fresh export**

Verify port `4202` is unused, serve `out` on that port with a hidden process, then run:

```powershell
$env:QA_BASE_URL='http://localhost:4202'
$env:NODE_PATH='C:\Users\app\AppData\Local\npm-cache\_npx\420ff84f11983ee5\node_modules'
& 'D:\Program Files\nodejs\node.exe' 'C:\Users\app\AppData\Local\npm-cache\_npx\420ff84f11983ee5\node_modules\@playwright\test\cli.js' test qa/production-storefront.spec.js --workers=1
```

Expected: 3/3 scenarios pass. Desktop and mobile payment groups remain inside horizontal and viewport bounds; all five marks are visible, 16–20px high, non-interactive, and the four footer groups remain unchanged.

- [ ] **Step 3: Compare the refreshed captures against the approved V4 target**

Open at original resolution:

```text
qa/screenshots/production-footer-1440x1000.png
qa/screenshots/production-footer-390x844.png
```

Reject and correct any P0/P1/P2 issue involving white logo tiles, a nested dark container, oversized marks, added footer height, uneven mark rhythm, crowding, clipping, incorrect alignment, horizontal overflow, or a payment interaction cue. Confirm the marks read as low-contrast footer metadata and remain subordinate to navigation and merchant information.

- [ ] **Step 4: Run the complete verification gates**

Run in this order:

```powershell
npm test
npm run typecheck
npm run build
npm run catalog:audit
npm run catalog:audit:bundle
git diff --check
git diff -- src/data/real-catalog.json data/scraped/license-audit.json public/images
npm run catalog:audit:publication
```

Expected:

- Unit/component tests: all pass.
- TypeScript: exit 0.
- Build: 126/126 pages.
- Normal and bundle audits: exit 0; bundle remains 39 chunks unless documented.
- Diff check: exit 0.
- Protected raw diff: empty.
- Publication audit: intentionally exits 1 while 100 product permissions remain pending.
- `.playwright-cli/` and `test-results/` remain present.

- [ ] **Step 5: Record QA and request independent review**

Append to `design-qa.md`:

- approved V4 footer-signature direction;
- exact 1440px and 390px screenshot paths;
- non-interactive semantics;
- measured mark heights and horizontal-bound results;
- test, typecheck, build, browser, and audit results;
- continuing publication blocker and no commercial launch-ready claim.

Use `superpowers:requesting-code-review` for a complete dirty-worktree review covering payment truthfulness, brand-asset use, non-interactivity, accessibility, responsive visual hierarchy, footer preservation, English-only output, raw-evidence preservation, and launch-block language. Resolve every accepted finding with focused RED/GREEN evidence and request re-review until Critical, Important, and Minor are all zero.
