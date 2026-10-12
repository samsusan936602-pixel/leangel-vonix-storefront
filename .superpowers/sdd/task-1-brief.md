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

