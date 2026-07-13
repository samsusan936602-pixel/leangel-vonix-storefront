import { describe, expect, it } from "vitest";
import { catalog } from "./catalog";
import { addCartItem, cartSubtotal, reconcileCartLines, updateCartItem, validateCartLines } from "./cart";

const line = {
  variantId: "v-1",
  sku: "STARTER-SAGE",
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

  it("reconciles restored lines against authoritative catalog data", () => {
    const product = catalog[0];
    const variant = product.variants[0];
    const tampered = { ...line, productHandle: product.handle, variantId: variant.id, sku: "FAKE", title: "Fake", variantTitle: "Fake", price: 0.01, currencyCode: "CAD", image: "/fake.jpg" };
    expect(reconcileCartLines([tampered], catalog)).toEqual([{
      productHandle: product.handle, variantId: variant.id, sku: variant.sku, title: product.title,
      variantTitle: variant.title, price: variant.price.amount,
      currencyCode: variant.price.currencyCode, image: product.image, quantity: 1,
    }]);
  });

  it("does not let a tampered first-line currency discard later canonical lines", () => {
    const products = catalog.filter((product) => product.variants[0]?.availableForSale && product.variants[0].price.currencyCode === "USD").slice(0, 2);
    const restored = products.map((product, index) => ({ ...line, productHandle: product.handle, variantId: product.variants[0].id, currencyCode: index === 0 ? "CAD" : "USD" }));
    expect(reconcileCartLines(restored, catalog)).toHaveLength(2);
  });

  it("drops stale, unavailable, malformed, and conflicting reconciled lines", () => {
    const product = catalog.find((entry) => entry.variants[0]?.availableForSale)!;
    const variant = product.variants[0];
    const valid = { ...line, productHandle: product.handle, variantId: variant.id };
    const unavailableProduct = { ...product, variants: [{ ...variant, availableForSale: false }] };
    expect(reconcileCartLines([valid], [unavailableProduct])).toEqual([]);
    expect(reconcileCartLines([{ ...valid, productHandle: "missing" }], catalog)).toEqual([]);
    expect(reconcileCartLines([{ ...valid, quantity: 0 }], catalog)).toEqual([]);
    expect(reconcileCartLines([valid, { ...valid, variantId: catalog.find((p) => p.variants[0]?.price.currencyCode !== variant.price.currencyCode)?.variants[0].id ?? "missing", productHandle: catalog.find((p) => p.variants[0]?.price.currencyCode !== variant.price.currencyCode)?.handle ?? "missing" }], catalog)).toHaveLength(1);
  });
});
