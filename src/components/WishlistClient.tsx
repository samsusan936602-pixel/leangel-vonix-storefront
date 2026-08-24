"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getBestSellers, products } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";
import { readWishlistIds, WISHLIST_EVENT } from "./WishlistButton";
import { useEffect, useMemo, useState } from "react";

export function WishlistClient() {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setIds(readWishlistIds());
    sync();
    window.addEventListener(WISHLIST_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(WISHLIST_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const savedProducts = useMemo(() => products.filter((product) => ids.includes(product.id)), [ids]);
  const recommendations = getBestSellers().filter((product) => !ids.includes(product.id)).slice(0, 4);

  return (
    <main>
      <section className="subpage-hero">
        <div>
          <span className="micro">Wishlist preview</span>
          <h1>Saved court picks live in this browser.</h1>
          <p>
            Wishlist items are stored locally under <strong>leangel-vonix-wishlist</strong>. No account sync or backend profile is used in this static preview.
          </p>
        </div>
      </section>

      <section className="section">
        {savedProducts.length > 0 ? (
          <>
            <div className="section-heading">
              <h2>{savedProducts.length} saved items</h2>
              <p>Add or remove items from product cards and PDPs. This list updates without a real account.</p>
            </div>
            <div className="product-grid product-grid--compact">
              {savedProducts.map((product) => (
                <ProductCard product={product} compact key={product.id} />
              ))}
            </div>
          </>
        ) : (
          <div className="empty-state empty-state--page">
            <h2>Your wishlist is empty</h2>
            <p>Save best sellers while you compare paddles, kits, balls, and bags.</p>
            <div className="recommendation-row">
              {recommendations.map((product) => (
                <Link href={`/products/${product.slug}`} key={product.id}>
                  {product.name}
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              ))}
            </div>
            <Link className="button button--lime" href="/categories/paddles">Shop paddles</Link>
          </div>
        )}
      </section>
    </main>
  );
}
