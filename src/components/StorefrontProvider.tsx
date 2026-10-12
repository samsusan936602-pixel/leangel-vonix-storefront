"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { makeLineId, type PrivacyPreferenceInput } from "@/lib/commerce-contracts";
import { products } from "@/lib/catalog";
import type { CartLine } from "@/lib/types";

export const PRIVACY_KEY = "leangel-vonix-privacy";
export const defaultPrivacyPreferences: PrivacyPreferenceInput = {
  saleOrShareOptOut: true,
  analyticsAllowed: false,
  marketingAllowed: false
};

type StorefrontContextValue = {
  lines: CartLine[];
  isCartOpen: boolean;
  lastAddedLineId: string | null;
  setCartOpen: (open: boolean) => void;
  addLine: (productId: string, variantId: string, quantity?: number) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  removeLine: (lineId: string) => void;
  clearCart: () => void;
  count: number;
  subtotal: number;
  privacyPreferences: PrivacyPreferenceInput;
  savePrivacyPreferences: (preferences: PrivacyPreferenceInput) => void;
};

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

export function StorefrontProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isCartOpen, setCartOpen] = useState(false);
  const [lastAddedLineId, setLastAddedLineId] = useState<string | null>(null);
  const [privacyPreferences, setPrivacyPreferences] = useState<PrivacyPreferenceInput>(defaultPrivacyPreferences);

  useEffect(() => {
    const stored = window.localStorage.getItem("leangel-vonix-cart");
    if (stored) {
      try {
        setLines(JSON.parse(stored) as CartLine[]);
      } catch {
        setLines([]);
      }
    }
  }, []);

  useEffect(() => {
    const stored = window.localStorage.getItem(PRIVACY_KEY);
    if (stored) {
      try {
        setPrivacyPreferences({ ...defaultPrivacyPreferences, ...(JSON.parse(stored) as PrivacyPreferenceInput) });
      } catch {
        setPrivacyPreferences(defaultPrivacyPreferences);
      }
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem("leangel-vonix-cart", JSON.stringify(lines));
  }, [lines]);

  useEffect(() => {
    if (!lastAddedLineId) return;
    const timer = window.setTimeout(() => setLastAddedLineId(null), 1400);
    return () => window.clearTimeout(timer);
  }, [lastAddedLineId]);

  useEffect(() => {
    if (pathname === "/checkout" || pathname === "/checkout/complete") {
      setCartOpen(false);
    }
  }, [pathname]);

  const value = useMemo<StorefrontContextValue>(() => {
    const addLine = (productId: string, variantId: string, quantity = 1) => {
      const lineId = makeLineId({ productId, variantId, quantity });
      setLastAddedLineId(lineId);
      setLines((current) => {
        const existing = current.find((line) => line.lineId === lineId);
        if (existing) {
          return current.map((line) =>
            line.lineId === lineId ? { ...line, quantity: Math.min(line.quantity + quantity, 12) } : line
          );
        }
        return [...current, { lineId, productId, variantId, quantity }];
      });
      setCartOpen(true);
    };

    const updateQuantity = (lineId: string, quantity: number) => {
      if (quantity <= 0) {
        setLines((current) => current.filter((line) => line.lineId !== lineId));
        return;
      }
      setLines((current) =>
        current.map((line) => (line.lineId === lineId ? { ...line, quantity: Math.min(quantity, 12) } : line))
      );
    };

    const removeLine = (lineId: string) => {
      setLines((current) => current.filter((line) => line.lineId !== lineId));
    };

    const subtotal = lines.reduce((sum, line) => {
      const product = products.find((item) => item.id === line.productId);
      const variant = product?.variants.find((item) => item.id === line.variantId);
      return sum + (variant?.price ?? product?.price ?? 0) * line.quantity;
    }, 0);

    return {
      lines,
      isCartOpen,
      lastAddedLineId,
      setCartOpen,
      addLine,
      updateQuantity,
      removeLine,
      clearCart: () => setLines([]),
      count: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotal,
      privacyPreferences,
      savePrivacyPreferences: (preferences) => {
        setPrivacyPreferences(preferences);
        window.localStorage.setItem(PRIVACY_KEY, JSON.stringify(preferences));
      }
    };
  }, [isCartOpen, lastAddedLineId, lines, privacyPreferences]);

  return <StorefrontContext.Provider value={value}>{children}</StorefrontContext.Provider>;
}

export function useStorefront() {
  const context = useContext(StorefrontContext);
  if (!context) {
    throw new Error("useStorefront must be used inside StorefrontProvider");
  }
  return context;
}
