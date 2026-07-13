# LEANGEL VONIX Brand, Variants, and Policies Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert the existing storefront into an English-only LEANGEL VONIX experience with centralized verified merchant facts, data-driven product variants, a complete footer/customer-care structure, and U.S./Colorado-oriented review-ready policies.

**Architecture:** A typed merchant configuration owns all public identity and operational facts. Product pages continue to use canonical catalog variants through shared variant resolvers, while footer, contact, FAQ, policy, accessibility, metadata, and tests consume centralized configuration/content modules. Existing static export, local cart/checkout boundaries, mature visual system, and external-service exclusions remain unchanged.

**Tech Stack:** Next.js 15 App Router static export, React 19, strict TypeScript, Zustand 5, Vitest 3, Testing Library, Playwright CLI/test tooling, Phosphor Icons, existing global CSS.

## Global Constraints

- Public brand must be `LEANGEL VONIX`; legal entity must be `LEANGEL VONIX INC` where legal identity is required.
- Jurisdiction is Colorado; public mailing address is `909 Nocturne Dr, Salt Lake City, UT 84116, United States`; public phone is `654-654-9889`.
- Sales and shipping region is United States only.
- Return request window is 7 calendar days after delivery.
- Change-of-mind items must be unused, unopened, and in original condition; customer pays change-of-mind return shipping.
- LEANGEL VONIX covers verified damaged, defective, or incorrect items.
- Support email and support hours are unset and must be omitted, never rendered blank or as placeholders.
- Never store or expose driver-license information, banking information, entity identifiers, or internal identity evidence.
- Every visitor-facing string must be English; remove old-brand text, Chinese text, mojibake, mixed-language separators, and encoding artifacts.
- Preserve raw product JSON, images, source URLs, audit records, and internal catalog provenance without exposing them publicly.
- Render product variant controls only from verified catalog variants; never invent options, stock, prices, materials, colors, sizes, formats, or images.
- Preserve the existing mature botanical palette, Cormorant Garamond/Manrope typography, adult-oriented tone, photography, spacing, and component composition.
- Do not install dependencies or connect payment, server orders, inventory, email, logistics, CMS, analytics, advertising, or another external service.
- Keep `output: "export"` and 126 static pages unless a documented, intentional route change explains a different count.
- Policies must match current site behavior and approved merchant facts; do not guarantee legal/platform approval or present the content as legal advice.
- Use strict TDD: verify focused RED for the intended missing behavior before production changes, then focused GREEN, full tests, typecheck, and task-scoped commit.
- Preserve `.playwright-cli/`, `test-results/`, workflow scratch, and unrelated user files; do not push, merge, or create a PR without separate authorization.

---

## File Map

- Create `src/config/merchant.ts`: typed public merchant facts and helpers.
- Create `src/config/merchant.test.ts`: configuration validation and optional-field omission.
- Create `src/lib/english-copy.ts`: visitor-text validation for Han characters and known encoding artifacts.
- Create `src/lib/english-copy.test.ts`: English-boundary unit coverage.
- Modify `src/app/layout.tsx`, `src/components/header.tsx`, `src/components/footer.tsx`, `src/components/checkout-form.tsx`: LEANGEL VONIX brand migration.
- Modify `src/lib/catalog-public.ts`, `src/components/product-detail.tsx`, `src/components/product-card.tsx`, `src/store/cart-store.ts`: verified variant-selection consistency.
- Modify related product/cart component tests: multi-variant selection, disabled options, price/cart identity, and keyboard behavior.
- Create `src/content/policies.ts`: centralized public policy/service content using merchant configuration.
- Modify `src/app/policies/[policy]/page.tsx`, `src/app/contact/page.tsx`, `src/app/faq/page.tsx`, `src/app/accessibility/page.tsx`, `src/app/about/page.tsx`: complete service and policy pages.
- Modify `src/lib/visitor-copy.test.ts`: brand, English-only, policy consistency, footer routes, and forbidden claims.
- Modify `src/app/globals.css`: scoped footer, contact, policy, and variant-option styles only.
- Modify `qa/production-storefront.spec.js`: brand, footer links, service routes, policies, variants, English boundary, desktop/mobile QA.
- Modify `design-qa.md` and `qa/screenshots/`: accepted final evidence.

## Task 1: Centralized Merchant Configuration and Brand Migration

**Files:**
- Create: `src/config/merchant.ts`
- Create: `src/config/merchant.test.ts`
- Modify: `src/app/layout.tsx`
- Modify: `src/components/header.tsx`
- Modify: `src/components/footer.tsx`
- Modify: `src/components/checkout-form.tsx`
- Modify: `src/lib/visitor-copy.test.ts`

**Interfaces:**
- Produces `MerchantConfig`, `merchant`, `formatMerchantAddress()`, and `merchantPhoneHref()`.
- All later service/policy tasks consume this module rather than duplicating facts.

- [ ] **Step 1: Write failing merchant and rendered-brand tests**

Create `src/config/merchant.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { formatMerchantAddress, merchant, merchantPhoneHref } from "./merchant";

describe("merchant configuration", () => {
  it("contains the verified public merchant facts", () => {
    expect(merchant).toMatchObject({
      brandName: "LEANGEL VONIX",
      legalName: "LEANGEL VONIX INC",
      jurisdiction: "Colorado",
      phone: "654-654-9889",
      serviceCountries: ["United States"],
      returnWindowDays: 7,
      supportEmail: null,
      supportHours: null,
    });
    expect(formatMerchantAddress()).toBe("909 Nocturne Dr, Salt Lake City, UT 84116, United States");
    expect(merchantPhoneHref()).toBe("tel:+16546549889");
  });

  it("never contains internal identity or banking fields", () => {
    expect(JSON.stringify(merchant)).not.toMatch(/driver|license|bank|routing|account|entity.?id/i);
  });
});
```

Add to `src/lib/visitor-copy.test.ts`:

```tsx
it("uses LEANGEL VONIX branding and omits the old public brand", () => {
  const { container } = render(<><Header /><Footer /></>);
  expect(container).toHaveTextContent("LEANGEL VONIX");
  expect(container.textContent).not.toMatch(/Quiet Nature/i);
  expect(document.title).not.toMatch(/Quiet Nature/i);
});
```

- [ ] **Step 2: Run focused tests and confirm RED**

Run:

```powershell
npm test -- src/config/merchant.test.ts src/lib/visitor-copy.test.ts
```

Expected: FAIL because `merchant.ts` does not exist and current rendered branding still says Quiet Nature Studio.

- [ ] **Step 3: Implement the typed configuration**

Create `src/config/merchant.ts`:

```ts
export interface MerchantConfig {
  brandName: string;
  legalName: string;
  entityForm: "Corporation";
  jurisdiction: "Colorado";
  address: {
    street: string;
    city: string;
    region: string;
    postalCode: string;
    country: "United States";
  };
  phone: string;
  supportEmail: string | null;
  supportHours: string | null;
  serviceCountries: readonly ["United States"];
  returnWindowDays: 7;
  changeOfMindReturnShipping: "customer";
  merchantErrorReturnShipping: "merchant";
  policyEffectiveDate: "July 13, 2026";
}

export const merchant: MerchantConfig = {
  brandName: "LEANGEL VONIX",
  legalName: "LEANGEL VONIX INC",
  entityForm: "Corporation",
  jurisdiction: "Colorado",
  address: {
    street: "909 Nocturne Dr",
    city: "Salt Lake City",
    region: "UT",
    postalCode: "84116",
    country: "United States",
  },
  phone: "654-654-9889",
  supportEmail: null,
  supportHours: null,
  serviceCountries: ["United States"],
  returnWindowDays: 7,
  changeOfMindReturnShipping: "customer",
  merchantErrorReturnShipping: "merchant",
  policyEffectiveDate: "July 13, 2026",
};

export function formatMerchantAddress(): string {
  const { street, city, region, postalCode, country } = merchant.address;
  return `${street}, ${city}, ${region} ${postalCode}, ${country}`;
}

export function merchantPhoneHref(): string {
  return `tel:+1${merchant.phone.replace(/\D/g, "")}`;
}
```

- [ ] **Step 4: Migrate core brand surfaces**

Use `merchant.brandName` in root metadata, Header wordmark/home accessible label, Footer identity, checkout wordmark, confirmation context, and copyright. Use `merchant.legalName` only in the footer company/legal area.

Root metadata becomes:

```ts
export const metadata: Metadata = {
  title: { default: "LEANGEL VONIX | Creative Projects for Adults", template: "%s | LEANGEL VONIX" },
  description: "Creative projects for crochet, embroidery, painting, clay craft, and bookbinding.",
  icons: { icon: "/images/embroidery-kit.jpg" },
};
```

Do not expose unset email/hours or add structured data in this task.

- [ ] **Step 5: Run focused and full verification**

Run:

```powershell
npm test -- src/config/merchant.test.ts src/lib/visitor-copy.test.ts src/components/checkout-form.test.tsx
npm test
npm run typecheck
```

Expected: all tests pass and typecheck exits 0.

- [ ] **Step 6: Commit Task 1**

Stage only Task 1 files and commit:

```powershell
git commit -m "feat: centralize LEANGEL VONIX merchant identity"
```

Do not stage temporary evidence directories.

## Task 2: English-Only Visitor Boundary

**Files:**
- Create: `src/lib/english-copy.ts`
- Create: `src/lib/english-copy.test.ts`
- Modify: visitor components containing mojibake or mixed-language separators.
- Modify: `src/lib/visitor-copy.test.ts`

**Interfaces:**
- Produces `findEnglishCopyViolations(value: string): EnglishCopyViolation[]` and `assertEnglishVisitorCopy(value: string): void` for tests/build-time validation.

- [ ] **Step 1: Write failing English-boundary tests**

Create `src/lib/english-copy.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { findEnglishCopyViolations } from "./english-copy";

describe("English visitor copy", () => {
  it.each(["中文", "Add to cart 路 $20", "40鈥?9", "390脳844", "漏 2026", "bad � text"])(
    "rejects non-English or damaged copy: %s",
    (value) => expect(findEnglishCopyViolations(value).length).toBeGreaterThan(0),
  );

  it.each(["LEANGEL VONIX", "Add to cart — $20.00", "© 2026", "7-day returns", "Crochet & Embroidery"])(
    "accepts English copy and valid punctuation: %s",
    (value) => expect(findEnglishCopyViolations(value)).toEqual([]),
  );
});
```

Add a rendered test that includes Header, Footer, ProductDetail with a meaningful option, CartDrawer, CheckoutForm, FAQ, Contact, Accessibility, and every policy page, then calls the validator on `container.textContent`.

- [ ] **Step 2: Run tests and confirm RED**

Run `npm test -- src/lib/english-copy.test.ts src/lib/visitor-copy.test.ts`.

Expected: FAIL because the validator does not exist and visitor product copy still contains damaged separators such as `路`.

- [ ] **Step 3: Implement the validator**

Create `src/lib/english-copy.ts`:

```ts
export interface EnglishCopyViolation { token: string; index: number }

const han = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/gu;
const damagedTokens = ["路", "鈥", "脳", "漏", "�"];

export function findEnglishCopyViolations(value: string): EnglishCopyViolation[] {
  const violations: EnglishCopyViolation[] = [];
  for (const match of value.matchAll(han)) violations.push({ token: match[0], index: match.index ?? 0 });
  for (const token of damagedTokens) {
    let index = value.indexOf(token);
    while (index >= 0) {
      if (!violations.some((violation) => violation.index === index && violation.token === token)) {
        violations.push({ token, index });
      }
      index = value.indexOf(token, index + token.length);
    }
  }
  return violations.sort((a, b) => a.index - b.index);
}

export function assertEnglishVisitorCopy(value: string): void {
  const violations = findEnglishCopyViolations(value);
  if (violations.length) throw new Error(`Non-English or damaged visitor copy: ${JSON.stringify(violations)}`);
}
```

- [ ] **Step 4: Remove every proven visitor violation**

Replace damaged separators with semantic layout or English punctuation. For example:

```tsx
<p className="eyebrow">
  {product.categoryLabel}{hasSkill ? ` — ${product.skillLevel?.replace("-", " ")}` : ""}
</p>

{purchasable ? `Add to cart — ${price}` : "Unavailable"}
```

Do not alter raw catalog/source/audit files. If a raw product title contains a detected non-English/damaged token, sanitize only the visitor projection with a deterministic source-backed replacement or omit the damaged fragment; record the product and transformation in tests.

- [ ] **Step 5: Verify and commit**

Run:

```powershell
npm test -- src/lib/english-copy.test.ts src/lib/visitor-copy.test.ts src/components/product-presentation.test.tsx
npm test
npm run typecheck
```

Expected: pass.

Commit:

```powershell
git commit -m "fix: enforce English-only visitor copy"
```

## Task 3: Verified Variant Selection Experience

**Files:**
- Modify: `src/lib/catalog-public.ts`
- Modify: `src/components/product-detail.tsx`
- Modify: `src/components/product-card.tsx`
- Modify: `src/store/cart-store.ts`
- Modify: `src/app/globals.css`
- Modify: `src/components/product-presentation.test.tsx`
- Modify: `src/store/cart-store.test.ts`

**Interfaces:**
- Consumes canonical `ProductVariant.selectedOptions`, `getActivePurchasableVariant`, and catalog-authoritative cart behavior.
- Produces `getVerifiedOptionGroups(product): VerifiedOptionGroup[]` and a selected canonical variant id.

- [ ] **Step 1: Write failing variant-group and UI tests**

Add pure tests:

```ts
const multiVariant = {
  ...catalog[0],
  variants: [
    { ...catalog[0].variants[0], id: "small-sage", title: "Small / Sage", selectedOptions: { Size: "Small", Color: "Sage" }, availableForSale: true },
    { ...catalog[0].variants[0], id: "large-sage", title: "Large / Sage", selectedOptions: { Size: "Large", Color: "Sage" }, price: { amount: 48, currencyCode: "USD" }, availableForSale: true },
    { ...catalog[0].variants[0], id: "small-clay", title: "Small / Clay", selectedOptions: { Size: "Small", Color: "Clay" }, availableForSale: false },
  ],
};

expect(getVerifiedOptionGroups(multiVariant)).toEqual([
  { name: "Size", values: ["Small", "Large"] },
  { name: "Color", values: ["Sage", "Clay"] },
]);
```

Add component tests that select `Large / Sage`, observe the `$48.00` price, add to cart, and assert canonical `large-sage`. Assert `Small / Clay` is visible but disabled. Assert a single Default variant has no `Options` group.

- [ ] **Step 2: Run focused tests and confirm RED**

Run:

```powershell
npm test -- src/components/product-presentation.test.tsx src/store/cart-store.test.ts src/lib/catalog-public.test.ts
```

Expected: FAIL because grouped verified-option helpers and disabled unavailable choices are not fully implemented.

- [ ] **Step 3: Implement verified option groups**

Add:

```ts
export interface VerifiedOptionGroup { name: string; values: string[] }

export function getVerifiedOptionGroups(product: Product): VerifiedOptionGroup[] {
  const names = [...new Set(product.variants.flatMap((variant) => Object.keys(variant.selectedOptions)))];
  return names.map((name) => ({
    name,
    values: [...new Set(product.variants.flatMap((variant) => variant.selectedOptions[name] ? [variant.selectedOptions[name]] : []))],
  })).filter((group) => group.values.length > 0);
}
```

Use complete-variant buttons when independently selecting option values would create a nonexistent combination. Each button displays verified option values/title, current price where useful, and disabled availability. Use `aria-pressed`, `disabled`, visible focus, and 44px mobile targets.

- [ ] **Step 4: Ensure selected-variant consistency**

Product detail state stores only a canonical variant id. Price, availability, SKU context, and Add to Cart derive from the matching `product.variants` entry. `addProduct` continues to resolve canonical variant data by id and never trusts caller fields.

- [ ] **Step 5: Add scoped styles**

Append selectors such as:

```css
.variant-options{display:grid;gap:14px;margin:24px 0}
.variant-option-list{display:flex;flex-wrap:wrap;gap:10px}
.variant-choice[aria-pressed="true"]{border-color:var(--forest);background:var(--parchment)}
.variant-choice:disabled{cursor:not-allowed;opacity:.5}
```

- [ ] **Step 6: Verify and commit**

Run focused tests, full `npm test`, and `npm run typecheck`; expect all to pass.

Commit:

```powershell
git commit -m "feat: add verified product variant selection"
```

## Task 4: Footer, Contact, About, and Customer-Care Navigation

**Files:**
- Modify: `src/components/footer.tsx`
- Modify: `src/app/contact/page.tsx`
- Modify: `src/app/about/page.tsx`
- Modify: `src/app/globals.css`
- Modify: `src/lib/visitor-copy.test.ts`

**Interfaces:**
- Consumes `merchant`, `formatMerchantAddress`, and `merchantPhoneHref`.
- Produces a complete four-group footer and public Contact/About pages with no unset fields.

- [ ] **Step 1: Write failing footer and route-content tests**

Add tests asserting exact group headings and links:

```tsx
expect(screen.getByRole("heading", { name: "Shop" })).toBeInTheDocument();
expect(screen.getByRole("link", { name: "Crochet" })).toHaveAttribute("href", "/shop/crochet");
expect(screen.getByRole("link", { name: "Shipping Policy" })).toHaveAttribute("href", "/policies/shipping");
expect(screen.getByRole("link", { name: "Returns and Refunds" })).toHaveAttribute("href", "/policies/refund");
expect(screen.getByRole("link", { name: "About LEANGEL VONIX" })).toHaveAttribute("href", "/about");
expect(screen.getByRole("link", { name: "654-654-9889" })).toHaveAttribute("href", "tel:+16546549889");
expect(screen.queryByText(/email|support hours/i)).not.toBeInTheDocument();
```

Render Contact/About and assert legal name, address, phone, United States scope, and absence of forms/email/hours.

- [ ] **Step 2: Run focused tests and confirm RED**

Run `npm test -- src/lib/visitor-copy.test.ts`.

Expected: FAIL because the footer lacks required groups/links and Contact/About lack merchant identity.

- [ ] **Step 3: Implement the footer and pages**

Build the four approved groups from explicit arrays of English labels/hrefs. Render the company block from merchant helpers. Contact page provides phone-based topics only. About page describes the brand/catalog experience without unsupported company history, team, sustainability, sales, or service claims.

- [ ] **Step 4: Add responsive styles**

Keep the existing forest footer. Use four readable columns at desktop, two at tablet, one or two at mobile based on measured width. Ensure long address text wraps, phone targets are at least 44px high on mobile, and no horizontal overflow appears.

- [ ] **Step 5: Verify and commit**

Run focused/full tests and typecheck. Commit:

```powershell
git commit -m "feat: complete footer and customer contact surfaces"
```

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

## Task 6: Browser QA, Evidence, and Final Verification

**Files:**
- Modify: `qa/production-storefront.spec.js`
- Modify: `design-qa.md`
- Update through Playwright: relevant `qa/screenshots/production-*.png`

**Interfaces:**
- Consumes complete Tasks 1-5.
- Produces verified English-only LEANGEL VONIX browser evidence and final review record.

- [ ] **Step 1: Add failing browser expectations before recapture**

Extend browser tests to require:

- Header/footer display LEANGEL VONIX and never Quiet Nature.
- Every footer link returns the intended page, not 404/directory output.
- Contact, FAQ, Shipping, Returns, Privacy, Terms, Accessibility, and About render expected English headings and centralized facts.
- No Chinese/Han characters or known mojibake tokens appear in visible text.
- No blank support email/hours labels appear.
- A synthetic verified multi-variant product component flow covers selection/price/cart in unit tests; browser route behavior is exercised when real catalog data includes a meaningful variant.
- Desktop/mobile footer bounds fit the viewport.
- Existing cart, checkout, repeat checkout, confirmation refresh, filter, unavailable product, focus, reduced motion, overflow, image, and console checks remain green.

Run against the current pre-change build and confirm expected RED on old brand/footer/policy assertions before final implementation evidence is accepted.

- [ ] **Step 2: Build and serve a fresh static export**

Run `npm run build`; require 126/126 pages. Serve `out` through the existing temporary static-server method without adding a project dependency. Record exact URL and server command.

- [ ] **Step 3: Run Playwright and fix only proven gaps**

Run `qa/production-storefront.spec.js`. For each failure, add the narrowest component/unit reproduction first, verify RED, implement the minimum fix, verify GREEN, then rerun the browser scenario.

- [ ] **Step 4: Capture and inspect evidence**

Recapture at minimum:

- Home 1440x1000.
- Shop 1440x1000 and 390x844.
- Product detail with variant controls when verified data exists or a test-only component screenshot if no public product has meaningful variants; never alter production catalog to manufacture evidence.
- Footer desktop and mobile states.
- Contact page.
- Shipping Policy.
- Returns and Refunds.
- Privacy Policy.
- Terms of Use.
- Accessibility Statement.

Open each changed screenshot at original resolution. Reject loading, clipped, wrong-state, old-brand, mixed-language, blank-field, or horizontal-overflow evidence.

- [ ] **Step 5: Update internal QA documentation**

Append a dated LEANGEL VONIX brand/variants/policies section to `design-qa.md` with screenshot paths, route checks, merchant-fact consistency, English validation, variant evidence limits, policy-source links, accessibility checks, console/overflow results, and the internal reminder that legal/operational review is still required.

- [ ] **Step 6: Run final verification**

Run:

```powershell
npm test
npm run typecheck
npm run build
git diff --check
git status --short
```

Expected: all tests pass, typecheck exits 0, build succeeds with 126 pages, diff check is clean, intended evidence/code is tracked, and only preserved temporary directories remain untracked.

- [ ] **Step 7: Final code review and commit**

Invoke `superpowers:requesting-code-review` with the complete task range. Fix all Critical and Important findings with TDD and re-review until clean.

Commit final QA evidence:

```powershell
git commit -m "test: verify LEANGEL VONIX storefront review surfaces"
```

Do not push.

## Plan Self-Review Result

- Spec coverage: merchant identity, English boundary, brand migration, verified variant selection, footer, Contact, About, Shipping, Returns, Privacy, Terms, Accessibility, FAQ, metadata, browser QA, screenshots, and final review are covered by Tasks 1-6.
- Scope: six independently reviewable vertical tasks; no external-service or visual-redesign work is included.
- Completeness: every behavior-changing task contains concrete interfaces, tests, RED/GREEN commands, implementation details, verification, and commit boundaries.
- Type consistency: `MerchantConfig`, `merchant`, `VerifiedOptionGroup`, `getVerifiedOptionGroups`, `PolicyKey`, `PolicyPageContent`, and English-copy validator names remain consistent across tasks.
- Data safety: sensitive identity/banking fields, raw catalog evidence, images, audit records, and untracked temporary evidence are explicitly protected.
- Legal accuracy: policy content is review-oriented and tied to verified facts/current behavior; the plan makes no approval guarantee and retains counsel/operational review as an internal gate.
