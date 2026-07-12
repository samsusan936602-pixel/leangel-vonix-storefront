import { describe, expect, it } from "vitest";
import { addCartItem, cartSubtotal, updateCartItem, validateCartLines } from "./cart";

const line = {
  variantId: "v-1",
  productHandle: "starter",
  title: "Starter kit",
  variantTitle: "Sage",
  price: 39.99,
  currencyCode: "USD",
  image: "/test.jpg",
  quantity: 1,
};

describe("cart", () => {
  it("merges the same variant and calculates subtotal", () => {
    const { quantity: _quantity, ...item } = line;
    const once = addCartItem([], item, 1);
    expect(once.ok).toBe(true);
    const twice = addCartItem(once.lines, item, 2);
    expect(twice.lines).toHaveLength(1);
    expect(twice.lines[0].quantity).toBe(3);
    expect(cartSubtotal(twice.lines)).toBe(119.97);
  });

  it("removes an item when quantity becomes zero", () => {
    expect(updateCartItem([line], "v-1", 0)).toEqual([]);
  });

  it("rejects a product in a different currency from the cart", () => {
    const usd = { ...line, currencyCode: "USD" };
    const aud = { ...line, variantId: "aud", currencyCode: "AUD" };
    expect(addCartItem([usd], aud)).toEqual({ ok: false, reason: "currency-mismatch", lines: [usd] });
  });

  it("drops malformed restored lines", () => {
    expect(validateCartLines([
      { ...line, quantity: 1, currencyCode: "USD" },
      { ...line, variantId: "bad", quantity: 0, currencyCode: "USD" },
    ])).toHaveLength(1);
  });

  it("retains only the first currency when restored lines are mixed", () => {
    expect(validateCartLines([
      line,
      { ...line, variantId: "aud", currencyCode: "AUD" },
      { ...line, variantId: "usd-2" },
    ])).toEqual([line, { ...line, variantId: "usd-2" }]);
  });

  it("never totals mixed currencies", () => {
    expect(() => cartSubtotal([
      { ...line, currencyCode: "USD" },
      { ...line, variantId: "aud", currencyCode: "AUD" },
    ])).toThrow("Mixed currencies cannot be totaled");
  });
});
