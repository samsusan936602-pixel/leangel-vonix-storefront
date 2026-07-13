import { afterEach, describe, expect, it, vi } from "vitest";
import { cartSubtotal } from "@/lib/cart";
import { clearLegacyCartStorage, mergeCartPersistedState, migrateCartPersistedState, useCartStore } from "./cart-store";
import { catalog } from "@/lib/catalog";
import type { CartLine } from "@/lib/types";

const current: { lines: CartLine[]; open: boolean; message: null } = {
  lines: [],
  open: false,
  message: null,
};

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

describe("cart persistence", () => {
  afterEach(() => vi.restoreAllMocks());

  it("keeps cart-store import safe when legacy localStorage cleanup is denied", async () => {
    vi.resetModules();
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(function denyLegacyCart(this: Storage, key: string) {
      if (this === localStorage && key === "qns-cart") throw new DOMException("denied", "SecurityError");
    });

    await expect(import("./cart-store")).resolves.toHaveProperty("useCartStore");
  });

  it("keeps cart-store import safe when localStorage access is denied", async () => {
    vi.resetModules();
    vi.spyOn(globalThis, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError");
    });

    await expect(import("./cart-store")).resolves.toHaveProperty("useCartStore");
  });

  it("removes the stale legacy cart namespace", () => {
    localStorage.setItem("qns-cart", JSON.stringify({ state: { lines: [line] } }));
    clearLegacyCartStorage();
    expect(localStorage.getItem("qns-cart")).toBeNull();
  });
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

    expect(restored.lines).toEqual([{ ...authoritative, sku: variant.sku, title: product.title, variantTitle: variant.title, price: variant.price.amount, currencyCode: variant.price.currencyCode, image: product.image }]);
    expect(() => cartSubtotal(restored.lines)).not.toThrow();
  });

  it("uses the canonical product variant rather than caller-controlled fields", () => {
    const product = catalog.find((entry) => entry.variants[0]?.availableForSale)!;
    const canonical = product.variants[0];
    useCartStore.setState({ lines: [], open: false, message: null });
    useCartStore.getState().addProduct(product, { ...canonical, sku: "FAKE-SKU", title: "Fake", availableForSale: true, price: { amount: 0.01, currencyCode: "CAD" } });
    expect(useCartStore.getState().lines[0]).toMatchObject({ variantId: canonical.id, sku: canonical.sku, variantTitle: canonical.title, price: canonical.price.amount, currencyCode: canonical.price.currencyCode });
  });

  it("rederives a tampered persisted SKU from the canonical variant", () => {
    const product = catalog.find((entry) => entry.variants[0]?.availableForSale)!;
    const variant = product.variants[0];
    const restored = mergeCartPersistedState({ lines: [{ ...line, productHandle: product.handle, variantId: variant.id, sku: "TAMPERED" }] }, current);

    expect(restored.lines).toHaveLength(1);
    expect(restored.lines[0].sku).toBe(variant.sku);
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
