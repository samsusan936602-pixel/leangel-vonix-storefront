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

