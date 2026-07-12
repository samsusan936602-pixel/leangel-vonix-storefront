"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { canAddToCart } from "@/lib/catalog-public";
import type { Product } from "@/lib/types";
import { useCartStore } from "@/store/cart-store";

export function ProductCard({ product }: { product: Product }) {
  const addProduct = useCartStore((state) => state.addProduct);
  const purchasable = canAddToCart(product);
  const variant = purchasable ? product.variants[0] : undefined;
  const price = variant
    ? new Intl.NumberFormat("en-US", { style: "currency", currency: variant.price.currencyCode }).format(variant.price.amount)
    : "Unavailable";
  return <article className="product-card">
    <div className="product-image-wrap">
      <Link href={`/products/${product.handle}`}><Image src={product.image} alt={product.imageAlt} width={product.imageWidth} height={product.imageHeight}/></Link>
      {purchasable && (
        <button className="quick-add" onClick={() => addProduct(product)}>Quick add</button>
      )}
    </div>
    <div className="product-meta"><span>{product.categoryLabel}</span>{product.projectHours && <span>{product.projectHours}</span>}</div>
    <Link href={`/products/${product.handle}`}><h3>{product.title}</h3></Link>
    <strong>{price}</strong>
  </article>;
}
