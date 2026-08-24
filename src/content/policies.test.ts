import { describe, expect, it } from "vitest";
import { createCheckoutQuote, parseCheckoutConfirmation, validateCheckout, type CheckoutFields } from "@/lib/checkout";
import type { CartLine } from "@/lib/types";
import { faqContent, policyContent } from "./policies";

const rendered = JSON.stringify({ policyContent, faqContent });
const checkoutLine = (price: number): CartLine => ({
  variantId: "policy-contract",
  sku: "POLICY-CONTRACT",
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
    expect(rendered).toContain("Entity ID 2607071085598B");
    expect(rendered).toContain("909 Nocturne Dr");
    expect(rendered).toContain("(818) 649-9363");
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

  it("describes customer information in formal order and service terms", () => {
    const privacy = JSON.stringify(policyContent.privacy);

    expect(privacy).toMatch(/contact information.*delivery information.*order/i);
    expect(privacy).toMatch(/order request|customer care/i);
    expect(privacy).toMatch(/customer service|customer support/i);
    expect(privacy).toMatch(/fraud|security/i);
    expect(privacy).not.toMatch(/browser-local|browser-session|component state|sessionStorage|localStorage|payment service provider|service providers that support payment|may use cookies|order processing and fulfillment|does not.*(?:order|payment)/i);
  });

  it("keeps privacy and shipping claims linked to actual checkout behavior", () => {
    const emptyFields: CheckoutFields = { email: "", firstName: "", lastName: "", address: "", city: "", region: "", postalCode: "" };
    const requiredCheckoutFields = Object.keys(validateCheckout(emptyFields));
    const confirmation = parseCheckoutConfirmation(JSON.stringify({
      id: "LVX-ABCD1234",
      createdAt: "2026-07-13T00:00:00.000Z",
      currencyCode: "USD",
      total: 20,
      itemCount: 1,
    }));
    const paidEstimate = createCheckoutQuote([checkoutLine(1)]);
    const freeAt = Array.from({ length: 200 }, (_, index) => index + 1)
      .find((subtotal) => createCheckoutQuote([checkoutLine(subtotal)]).shipping === 0);
    const privacy = JSON.stringify(policyContent.privacy);
    const shipping = JSON.stringify(policyContent.shipping);

    expect(requiredCheckoutFields).toEqual(expect.arrayContaining(["email", "address", "city", "region", "postalCode"]));
    expect(privacy).toMatch(/contact information.*delivery information/i);
    expect(confirmation).not.toBeNull();
    expect(Object.keys(confirmation ?? {})).not.toEqual(expect.arrayContaining(["email", "address"]));
    expect(paidEstimate).toMatchObject({ currencyCode: "USD", shipping: 7.95 });
    expect(shipping).toContain(`$${paidEstimate.shipping.toFixed(2)}`);
    expect(freeAt).toBeDefined();
    expect(shipping).toContain(`$${freeAt}.00`);
    expect(shipping).toMatch(/Ground shipping/i);
    expect(shipping).toMatch(/Free at or above/i);
    expect(shipping).not.toMatch(/currency shown at checkout|in that currency/i);
    expect(shipping).not.toMatch(/browser-local|carrier quote|shipment booking|external.*order|future accepted order/i);
  });

  it("uses finished-store language without implementation disclosures", () => {
    expect(rendered).not.toMatch(/browser-local|browser-session|component state|sessionStorage|localStorage|stored in your browser|browser storage|does not (?:accept|process) (?:orders|payments)|no external checkout|future order|provided for browsing|use of this frontend|local checkout|real payment|(?:counsel|legal|operational) review/i);
    expect(rendered).not.toMatch(/cookie banner|analytics provider|sell your personal data/i);
  });

  it("keeps FAQ price and availability confirmation with Customer Care", () => {
    const cartAnswer = faqContent.find((entry) => entry.question === "Will my cart be saved?")?.answer ?? "";

    expect(cartAnswer).toMatch(/Customer Care confirms price and availability/i);
    expect(cartAnswer).not.toMatch(/confirmed during checkout/i);
  });

  it("omits unset and unsupported claims", () => {
    expect(rendered).not.toMatch(/support email|business hours|coming soon|before launch|live backend|free shipping|guaranteed delivery|instant refund/i);
  });

  it("covers every Shipping Policy requirement on that page", () => {
    const shipping = JSON.stringify(policyContent.shipping);
    for (const requirement of [
      /valid United States delivery addresses/i, /accurate delivery information/i,
      /delivery dates.*estimates.*expressly guaranteed/i,
      /address change.*cancellation.*before fulfillment/i, /carrier delays/i, /lost packages/i,
      /visibly damaged/i, /incorrect deliver/i, /delay.*cancellation.*refund obligations/i,
    ]) expect(shipping).toMatch(requirement);
  });

  it("covers every Returns lifecycle requirement on that page", () => {
    const returns = JSON.stringify(policyContent.refund);
    for (const requirement of [
      /without authorization/i, /after the window/i, /opened/i, /used/i, /altered/i,
      /damaged after delivery/i, /missing original contents/i, /order and shipment information/i,
      /photograph/i, /original shipping charge/i, /original payment method/i,
      /call/i, /7 calendar days/i,
    ]) expect(returns).toMatch(requirement);
    expect(returns).not.toMatch(/write to|written authorization/i);
  });

  it("covers every Privacy requirement on that page", () => {
    const privacy = JSON.stringify(policyContent.privacy);
    for (const requirement of [
      /security safeguards|protect/i, /retention|retain/i,
      /cookies|similar technologies/i, /children|under 13/i, /adults/i,
      /updated.*effective date/i,
      /privacy rights/i, /do(?:es)? not sell personal data/i,
    ]) expect(privacy).toMatch(requirement);
  });

  it("covers every Terms requirement on that page", () => {
    const terms = JSON.stringify(policyContent.terms);
    for (const requirement of [
      /order request/i, /customer care.*accept|accepted.*customer care/i, /payment.*confirm/i,
      /third-party content|third-party links|third-party services/i,
      /disclaimer/i, /limitation/i, /Colorado law/i, /jurisdiction/i, /changes.*effective date/i,
      /Entity ID 2607071085598B/i,
      /owns and operates/i, /adults.*general audience/i,
    ]) expect(terms).toMatch(requirement);
    expect(terms).not.toMatch(/subscription|auto-renew|arbitration|marketing consent/i);
    expect(terms).not.toMatch(/before the order is submitted|when the order is placed/i);
  });
});
