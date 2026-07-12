import { describe, expect, it } from "vitest";
import { addCartItem, cartSubtotal, updateCartItem } from "./cart";

describe("cart", () => {
  it("merges the same variant and calculates subtotal", () => {
    const item = { variantId: "v-1", productHandle: "starter", title: "Starter kit", variantTitle: "Sage", price: 39.99, image: "/test.jpg" };
    const once = addCartItem([], item, 1);
    const twice = addCartItem(once, item, 2);
    expect(twice).toHaveLength(1);
    expect(twice[0].quantity).toBe(3);
    expect(cartSubtotal(twice)).toBe(119.97);
  });

  it("removes an item when quantity becomes zero", () => {
    const item = { variantId: "v-1", productHandle: "starter", title: "Starter kit", variantTitle: "Sage", price: 39.99, image: "/test.jpg", quantity: 1 };
    expect(updateCartItem([item], "v-1", 0)).toEqual([]);
  });
});
