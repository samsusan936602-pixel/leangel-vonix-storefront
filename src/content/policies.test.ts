import { describe, expect, it } from "vitest";
import { createCheckoutQuote, parseCheckoutConfirmation, validateCheckout, type CheckoutFields } from "@/lib/checkout";
import type { CartLine } from "@/lib/types";
import { faqContent, policyContent } from "./policies";

const rendered = JSON.stringify({ policyContent, faqContent });
const checkoutLine = (price: number): CartLine => ({
  variantId: "policy-contract",
  productHandle: "policy-contract",
  title: "Policy contract",
  variantTitle: "Default",
  price,
  currencyCode: "USD",
  image: "/policy-contract.jpg",
  quantity: 1,
});

describe("public policy content", () => {
  it("uses consistent verified merchant facts", () => {
    expect(rendered).toContain("LEANGEL VONIX INC");
    expect(rendered).toContain("909 Nocturne Dr");
    expect(rendered).toContain("654-654-9889");
    expect(rendered).toContain("United States");
    expect(rendered).toMatch(/7 calendar days/i);
  });

  it("states the approved return responsibilities", () => {
    expect(rendered).toMatch(/unused, unopened, and in original condition/i);
    expect(rendered).toMatch(/customer.*return shipping/i);
    expect(rendered).toMatch(/damaged, defective, or incorrect/i);
    expect(rendered).toContain("LEANGEL VONIX INC will cover return shipping for a verified damaged, defective, or incorrect item.");
    expect(rendered).not.toMatch(/reasonable return shipping/i);
  });

  it("accurately describes checkout field handling and local confirmation storage", () => {
    const privacy = JSON.stringify(policyContent.privacy);

    expect(privacy).toMatch(/checkout form.*email.*delivery address/i);
    expect(privacy).toMatch(/component state.*page session/i);
    expect(privacy).toMatch(/confirmation metadata.*sessionStorage/i);
    expect(privacy).toMatch(/local.*browser-session confirmation/i);
    expect(privacy).toMatch(/not.*transmit.*server/i);
    expect(privacy).toMatch(/does not.*external order/i);
    expect(privacy).toMatch(/does not.*payment/i);
    expect(privacy).toMatch(/does not.*email.*fulfillment/i);
    expect(privacy).not.toMatch(/does not provide.*checkout.*form/i);
  });

  it("keeps privacy and shipping claims linked to actual checkout behavior", () => {
    const emptyFields: CheckoutFields = { email: "", firstName: "", lastName: "", address: "", city: "", region: "", postalCode: "" };
    const requiredCheckoutFields = Object.keys(validateCheckout(emptyFields));
    const confirmation = parseCheckoutConfirmation(JSON.stringify({
      id: "QNS-ABCD1234",
      createdAt: "2026-07-13T00:00:00.000Z",
      currencyCode: "USD",
      total: 20,
      itemCount: 1,
    }));
    const audLine = { ...checkoutLine(1), currencyCode: "AUD" };
    const paidEstimate = createCheckoutQuote([audLine]);
    const freeAt = Array.from({ length: 200 }, (_, index) => index + 1)
      .find((subtotal) => createCheckoutQuote([checkoutLine(subtotal)]).shipping === 0);
    const privacy = JSON.stringify(policyContent.privacy);
    const shipping = JSON.stringify(policyContent.shipping);

    expect(requiredCheckoutFields).toEqual(expect.arrayContaining(["email", "address", "city", "region", "postalCode"]));
    expect(privacy).toMatch(/email address.*delivery address/i);
    expect(confirmation).not.toBeNull();
    expect(Object.keys(confirmation ?? {})).not.toEqual(expect.arrayContaining(["email", "address"]));
    expect(privacy).toMatch(/confirmation metadata.*sessionStorage/i);
    expect(paidEstimate).toMatchObject({ currencyCode: "AUD", shipping: 7.95 });
    expect(shipping).toContain(`${paidEstimate.shipping.toFixed(2)} in the selected cart currency`);
    expect(freeAt).toBeDefined();
    expect(shipping).toContain(`${freeAt} threshold in that same currency`);
    expect(shipping).toMatch(/browser-local.*Ground shipping estimate/i);
    expect(shipping).toMatch(/Free at or above/i);
    expect(shipping).not.toMatch(/\$|USD|U\.S\. dollars/i);
    expect(shipping).toMatch(/not.*carrier quote.*shipment booking.*fulfillment commitment.*external.*order/i);
  });

  it("describes only the current local browser experience", () => {
    expect(rendered).toMatch(/browser.*device/i);
    expect(rendered).not.toMatch(/cookie banner|analytics provider|payment processor|sell your personal data/i);
  });

  it("omits unset and unsupported claims", () => {
    expect(rendered).not.toMatch(/support email|business hours|coming soon|before launch|live backend|free shipping|guaranteed delivery|instant refund/i);
  });
});
