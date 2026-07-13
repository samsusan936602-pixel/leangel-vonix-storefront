"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { addCartItem, reconcileCartLines, updateCartItem } from "@/lib/cart";
import { isPurchasableVariant } from "@/lib/catalog-public";
import { catalog } from "@/lib/catalog";
import type { CartLine, Product, ProductVariant } from "@/lib/types";

interface CartState {
  lines: CartLine[];
  open: boolean;
  message: "currency-mismatch" | null;
  addProduct: (product: Product, variant?: ProductVariant) => boolean;
  removeLine: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  setOpen: (open: boolean) => void;
  clearMessage: () => void;
  clear: () => void;
}

const CART_STORAGE_KEY = "leangel-vonix-cart";
const LEGACY_CART_STORAGE_KEY = "qns-cart";

export function clearLegacyCartStorage(): void {
  try {
    if (typeof globalThis !== "undefined") globalThis.localStorage?.removeItem(LEGACY_CART_STORAGE_KEY);
  } catch {
    // Storage may be unavailable in privacy-restricted browser contexts.
  }
}

clearLegacyCartStorage();

export function migrateCartPersistedState(_persisted: unknown, _version: number): { lines: CartLine[] } {
  return { lines: [] };
}

export function mergeCartPersistedState<T extends { lines: CartLine[] }>(persisted: unknown, current: T): T {
  const saved = persisted as { lines?: unknown } | null;
  return { ...current, lines: reconcileCartLines(saved?.lines, catalog) };
}

export const useCartStore = create<CartState>()(persist((set, get) => ({
  lines: [],
  open: false,
  message: null,
  addProduct: (product, selectedVariant) => {
    const requestedId = selectedVariant?.id;
    const variant = requestedId ? product.variants.find((item) => item.id === requestedId) : product.variants.find(isPurchasableVariant);
    if (product.availability !== "available" || !isPurchasableVariant(variant)) return false;
    const result = addCartItem(get().lines, {
      variantId: variant.id,
      sku: variant.sku,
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
  name: CART_STORAGE_KEY,
  version: 2,
  migrate: migrateCartPersistedState,
  partialize: (state) => ({ lines: state.lines }),
  merge: mergeCartPersistedState,
}));
