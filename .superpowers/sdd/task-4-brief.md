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

