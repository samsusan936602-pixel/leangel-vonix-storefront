"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { addCartItem, updateCartItem } from "@/lib/cart";
import type { CartLine, Product } from "@/lib/types";

interface CartState {
  lines: CartLine[];
  open: boolean;
  addProduct: (product: Product) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  setOpen: (open: boolean) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(persist((set) => ({
  lines: [],
  open: false,
  addProduct: (product) => set((state) => ({
    lines: addCartItem(state.lines, {
      variantId: product.variants[0].id,
      productHandle: product.handle,
      title: product.title,
      variantTitle: product.variants[0].title,
      price: product.variants[0].price.amount,
      image: product.image,
    }),
    open: true,
  })),
  updateQuantity: (variantId, quantity) => set((state) => ({ lines: updateCartItem(state.lines, variantId, quantity) })),
  setOpen: (open) => set({ open }),
  clear: () => set({ lines: [] }),
}), { name: "qns-cart", partialize: (state) => ({ lines: state.lines }) }));
