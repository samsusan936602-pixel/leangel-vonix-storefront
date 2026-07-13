import { describe, expect, it } from "vitest";
import { cartSubtotal } from "@/lib/cart";
import { mergeCartPersistedState, migrateCartPersistedState, useCartStore } from "./cart-store";
import { catalog } from "@/lib/catalog";

const current = {
  lines: [],
  open: false,
  message: null,
};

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

describe("cart persistence", () => {
  it("drops legacy lines without recoverable currency on version mismatch", () => {
    const legacy = { lines: [{ ...line, currencyCode: undefined }] };
    expect(migrateCartPersistedState(legacy, 1)).toEqual({ lines: [] });
  });

  it("does not install a mixed-currency hydrated state that crashes totals", () => {
    const product = catalog.find((entry) => entry.variants[0]?.availableForSale)!;
    const variant = product.variants[0];
    const authoritative = { ...line, productHandle: product.handle, variantId: variant.id };
    const restored = mergeCartPersistedState({
      lines: [authoritative, { ...line, variantId: "aud", currencyCode: "AUD" }],
    }, current);

    expect(restored.lines).toEqual([{ ...authoritative, title: product.title, variantTitle: variant.title, price: variant.price.amount, currencyCode: variant.price.currencyCode, image: product.image }]);
    expect(() => cartSubtotal(restored.lines)).not.toThrow();
  });

  it("uses the canonical product variant rather than caller-controlled fields", () => {
    const product = catalog.find((entry) => entry.variants[0]?.availableForSale)!;
    const canonical = product.variants[0];
    useCartStore.setState({ lines: [], open: false, message: null });
    useCartStore.getState().addProduct(product, { ...canonical, title: "Fake", availableForSale: true, price: { amount: 0.01, currencyCode: "CAD" } });
    expect(useCartStore.getState().lines[0]).toMatchObject({ variantId: canonical.id, variantTitle: canonical.title, price: canonical.price.amount, currencyCode: canonical.price.currencyCode });
  });

  it("rejects an unavailable verified variant selected by id", () => {
    const product = catalog.find((entry) => entry.variants[0]?.availableForSale)!;
    const unavailable = { ...product.variants[0], id: "sold-out", availableForSale: false };
    const withUnavailable = { ...product, variants: [...product.variants, unavailable] };
    useCartStore.setState({ lines: [], open: false, message: null });

    expect(useCartStore.getState().addProduct(withUnavailable, unavailable)).toBe(false);
    expect(useCartStore.getState().lines).toEqual([]);
  });
});
