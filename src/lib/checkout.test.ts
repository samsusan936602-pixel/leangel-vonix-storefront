import { describe, expect, it } from "vitest";
import { createCheckoutQuote, parseCheckoutConfirmation, validateCheckout } from "./checkout";

const valid = {
  email: "maker@example.com",
  firstName: "River",
  lastName: "Stone",
  address: "10 Pine Street",
  city: "Boulder",
  region: "CO",
  postalCode: "80301",
};

const line = {
  variantId: "v",
  sku: "KIT-DEFAULT",
  productHandle: "p",
  title: "Kit",
  variantTitle: "Default",
  price: 40,
  image: "/kit.jpg",
  quantity: 2,
  currencyCode: "USD",
};

describe("checkout domain", () => {
  it("associates errors with every required field", () => {
    expect(validateCheckout({ ...valid, email: "", postalCode: "x" })).toEqual({
      email: "Enter a valid email address.",
      postalCode: "Enter a valid 5-digit ZIP code.",
    });
  });

  it("accepts only states and DC for the United States delivery region", () => {
    expect(validateCheckout({ ...valid, region: "WA" }).region).toBeUndefined();
    expect(validateCheckout({ ...valid, region: "DC" }).region).toBeUndefined();
    expect(validateCheckout({ ...valid, region: "XX" }).region).toBe("Select a valid U.S. state or the District of Columbia.");
  });

  it("creates a currency-preserving presentation quote", () => {
    expect(createCheckoutQuote([line])).toEqual({
      currencyCode: "USD",
      subtotal: 80,
      shipping: 0,
      total: 80,
    });
  });

  it("rejects empty and mixed-currency carts", () => {
    expect(() => createCheckoutQuote([])).toThrow("Cart is empty");
    expect(() => createCheckoutQuote([line, { ...line, variantId: "v-2", currencyCode: "CAD" }]))
      .toThrow("Mixed currencies cannot be totaled");
  });

  it("accepts only LEANGEL VONIX-derived confirmation identifiers", () => {
    const confirmation = { id: "LVX-ABCD1234", createdAt: "2026-07-13T00:00:00.000Z", currencyCode: "USD", total: 40, itemCount: 1 };
    expect(parseCheckoutConfirmation(JSON.stringify(confirmation))).toEqual(confirmation);
    expect(parseCheckoutConfirmation(JSON.stringify({ ...confirmation, id: "QNS-ABCD1234" }))).toBeNull();
  });
});
