"use client";

import { Heart } from "lucide-react";
import { useEffect, useState } from "react";

export const WISHLIST_KEY = "leangel-vonix-wishlist";
export const WISHLIST_EVENT = "leangel-vonix-wishlist-change";

export function readWishlistIds() {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(WISHLIST_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function writeWishlistIds(ids: string[]) {
  window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
  window.dispatchEvent(new Event(WISHLIST_EVENT));
}

export function WishlistButton({ productId }: { productId: string }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(readWishlistIds().includes(productId));
    sync();
    window.addEventListener(WISHLIST_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(WISHLIST_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [productId]);

  const toggle = () => {
    const ids = readWishlistIds();
    const next = ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId];
    writeWishlistIds(next);
    setSaved(next.includes(productId));
  };

  return (
    <button
      className={`wishlist-button ${saved ? "is-saved" : ""}`}
      type="button"
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
      onClick={toggle}
    >
      <Heart size={17} aria-hidden="true" />
    </button>
  );
}
