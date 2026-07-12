"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { addCartItem, updateCartItem, validateCartLines } from "@/lib/cart";
import { canAddToCart } from "@/lib/catalog-public";
import type { CartLine, Product } from "@/lib/types";

interface CartState {
  lines: CartLine[];
  open: boolean;
  message: "currency-mismatch" | null;
  addProduct: (product: Product) => boolean;
  removeLine: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  setOpen: (open: boolean) => void;
  clearMessage: () => void;
  clear: () => void;
}

export function migrateCartPersistedState(_persisted: unknown, _version: number): { lines: CartLine[] } {
  return { lines: [] };
}

export function mergeCartPersistedState<T extends { lines: CartLine[] }>(persisted: unknown, current: T): T {
  const saved = persisted as { lines?: unknown } | null;
  return { ...current, lines: validateCartLines(saved?.lines) };
}

export const useCartStore = create<CartState>()(persist((set, get) => ({
  lines: [],
  open: false,
  message: null,
  addProduct: (product) => {
    if (!canAddToCart(product)) return false;
    const variant = product.variants[0];
    const result = addCartItem(get().lines, {
      variantId: variant.id,
      productHandle: product.handle,
      title: product.title,
      variantTitle: variant.title,
      price: variant.price.amount,
      currencyCode: variant.price.currencyCode,
      image: product.image,
    });
    if (!result.ok) {
      set({ message: result.reason });
      return false;
    }
    set({ lines: result.lines, open: true, message: null });
    return true;
  },
  removeLine: (variantId) => set((state) => ({ lines: state.lines.filter((line) => line.variantId !== variantId) })),
  updateQuantity: (variantId, quantity) => set((state) => ({ lines: updateCartItem(state.lines, variantId, quantity) })),
  setOpen: (open) => set({ open }),
  clearMessage: () => set({ message: null }),
  clear: () => set({ lines: [], message: null }),
}), {
  name: "qns-cart",
  version: 2,
  migrate: migrateCartPersistedState,
  partialize: (state) => ({ lines: state.lines }),
  merge: mergeCartPersistedState,
}));
