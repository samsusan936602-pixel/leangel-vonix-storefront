"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { formatVariantPrice, getActivePurchasableVariant, getCurrencyVariant, isPurchasableVariant } from "@/lib/catalog-public";
import type { Product, ProductVariant } from "@/lib/types";
import { useCartStore } from "@/store/cart-store";

export function ProductCard({ product, variant: resolvedVariant }: { product: Product; variant?: ProductVariant | null }) {
  const addProduct = useCartStore((state) => state.addProduct);
  const variant = resolvedVariant === undefined ? getActivePurchasableVariant(product) ?? getCurrencyVariant(product) : resolvedVariant ?? undefined;
  const purchasable = product.availability === "available" && isPurchasableVariant(variant);
  const price = formatVariantPrice(variant);
  return <article className="product-card">
    <div className="product-image-wrap">
      <Link href={`/products/${product.handle}`}><Image src={product.image} alt={product.imageAlt} width={product.imageWidth} height={product.imageHeight}/></Link>
      {purchasable && (
        <button className="quick-add" onClick={() => variant && addProduct(product, variant)}>Quick add</button>
      )}
    </div>
    <div className="product-meta"><span>{product.categoryLabel}</span>{product.projectHours && <span>{product.projectHours}</span>}</div>
    <Link className="product-title-link" href={`/products/${product.handle}`}><h3>{product.title}</h3></Link>
    <div className="product-purchase">
      {price && <strong className="product-price">{price}</strong>}
      <span className={`product-availability ${purchasable ? "is-available" : "is-unavailable"}`}>
        {purchasable ? "Available" : "Currently unavailable"}
      </span>
    </div>
  </article>;
}
