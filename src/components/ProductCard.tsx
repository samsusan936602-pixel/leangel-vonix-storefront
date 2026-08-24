"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { useStorefront } from "./StorefrontProvider";
import { WishlistButton } from "./WishlistButton";

export function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { addLine, lastAddedLineId } = useStorefront();
  const firstVariant = product.variants[0];
  const wasJustAdded = lastAddedLineId === `${product.id}:${firstVariant.id}`;

  return (
    <article className={`product-card ${compact ? "product-card--compact" : ""}`}>
      <Link href={`/products/${product.slug}`} className="product-card__media" aria-label={`View ${product.name}`}>
        <Image src={product.image} alt={product.name} fill sizes="(max-width: 768px) 90vw, 31vw" loading="eager" />
        <span className="product-card__status">{product.usapStatus}</span>
      </Link>
      <WishlistButton productId={product.id} />
      <div className="product-card__body">
        <div className="product-card__title-row">
          <Link href={`/products/${product.slug}`}>{product.name}</Link>
          <span>{formatPrice(product.price)}</span>
        </div>
        <p>{product.tagline}</p>
        <div className="product-card__chips">
          <span>{product.brand}</span>
          <span>{product.category}</span>
          <Link href={product.category === "Paddles" ? "/#paddle-finder" : "/size-guide"}>
            {product.category === "Paddles" ? "Paddle finder" : "Fit guide"}
          </Link>
        </div>
        <button
          className={`button button--dark product-card__button ${wasJustAdded ? "is-added" : ""}`}
          type="button"
          aria-live="polite"
          onClick={() => addLine(product.id, firstVariant.id)}
        >
          <ShoppingBag size={17} aria-hidden="true" />
          {wasJustAdded ? "Added" : "Quick add"}
        </button>
      </div>
    </article>
  );
}
