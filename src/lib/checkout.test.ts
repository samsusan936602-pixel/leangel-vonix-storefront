import { describe, expect, it } from "vitest";
import { createCheckoutQuote, validateCheckout } from "./checkout";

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
});
