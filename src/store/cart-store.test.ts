import { describe, expect, it } from "vitest";
import { cartSubtotal } from "@/lib/cart";
import { mergeCartPersistedState, migrateCartPersistedState } from "./cart-store";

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
    const restored = mergeCartPersistedState({
      lines: [line, { ...line, variantId: "aud", currencyCode: "AUD" }],
    }, current);

    expect(restored.lines).toEqual([line]);
    expect(() => cartSubtotal(restored.lines)).not.toThrow();
  });
});
