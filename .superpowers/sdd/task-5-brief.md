## Task 5: Review-Ready Policy, FAQ, and Accessibility Content

**Files:**
- Create: `src/content/policies.ts`
- Create: `src/content/policies.test.ts`
- Modify: `src/app/policies/[policy]/page.tsx`
- Modify: `src/app/faq/page.tsx`
- Modify: `src/app/accessibility/page.tsx`
- Modify: `src/app/globals.css`
- Modify: `src/lib/visitor-copy.test.ts`

**Interfaces:**
- Produces `policyContent`, `PolicyKey`, and `faqContent`, all derived from centralized merchant facts.

- [ ] **Step 1: Write failing policy-consistency tests**

Create `src/content/policies.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { faqContent, policyContent } from "./policies";

const rendered = JSON.stringify({ policyContent, faqContent });

describe("public policy content", () => {
  it("uses consistent verified merchant facts", () => {
    expect(rendered).toContain("LEANGEL VONIX INC");
    expect(rendered).toContain("909 Nocturne Dr");
    expect(rendered).toContain("654-654-9889");
    expect(rendered).toContain("United States");
    expect(rendered).toMatch(/7 calendar days/i);
  });

  it("omits unset and unsupported claims", () => {
    expect(rendered).not.toMatch(/support email|business hours|coming soon|before launch|live backend|free shipping|guaranteed delivery|instant refund/i);
  });
});
```

Add rendered-route tests for Privacy, Terms, Shipping, Returns, Accessibility, and FAQ headings, effective date, phone/address where relevant, and English-copy validation.

- [ ] **Step 2: Run policy tests and confirm RED**

Run:

```powershell
npm test -- src/content/policies.test.ts src/lib/visitor-copy.test.ts
```

Expected: FAIL because the centralized content module and complete policy facts do not exist.

- [ ] **Step 3: Implement policy content**

Create typed page content:

```ts
export type PolicyKey = "privacy" | "terms" | "shipping" | "refund";
export interface PolicySection { heading: string; paragraphs: string[] }
export interface PolicyPageContent { title: string; intro: string; effectiveDate: string; sections: PolicySection[] }
```

Populate the four policies with the approved design requirements. Every operational value must interpolate from `merchant` or its helpers. Include FTC shipping-delay/cancellation concepts in plain English without adding unsupported processing/delivery estimates. Privacy must accurately state current browser-local data behavior and Colorado rights only where applicable. Terms must not claim payment/order acceptance. Returns must state the approved 7-day and shipping-responsibility rules.

Create FAQ entries from the same merchant values for adult audience, U.S. service, variants, currency, cart persistence, 7-day return requests, responsibility for returns, phone contact, and accessibility reporting.

- [ ] **Step 4: Render policy and service pages**

Render semantic article headings, effective date, section headings, paragraphs, and public contact block. Do not add an acceptance checkbox or legal-consent interaction. Update Accessibility with phone/address feedback instructions and no conformance certification.

- [ ] **Step 5: Add readable policy styles**

Keep the existing editorial page width. Add a policy table of contents only if every anchor is generated from actual sections. Ensure long pages have readable line length, visible focus for links, and mobile spacing without decorative over-rounding.

- [ ] **Step 6: Verify and commit**

Run policy/copy tests, full tests, and typecheck. Commit:

```powershell
git commit -m "feat: add review-ready customer policies"
```

