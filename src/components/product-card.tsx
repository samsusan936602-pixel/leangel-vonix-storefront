"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Star } from "@phosphor-icons/react";
import type { Product } from "@/lib/types";
import { useCartStore } from "@/store/cart-store";

export function ProductCard({ product }: { product: Product }) {
  const addProduct = useCartStore((state) => state.addProduct);
  const price = new Intl.NumberFormat("en-US", { style: "currency", currency: product.variants[0].price.currencyCode }).format(product.variants[0].price.amount);
  return <article className="product-card">
    <div className="product-image-wrap">
      <Link href={`/products/${product.handle}`}><Image src={product.image} alt={product.imageAlt} width={product.imageWidth} height={product.imageHeight}/></Link>
      <button className="wish-button" aria-label={`Save ${product.title}`}><Heart size={19}/></button>
      <button className="quick-add" onClick={() => addProduct(product)}>Quick add</button>
    </div>
    <div className="product-meta"><span>{product.categoryLabel}</span>{product.projectHours !== "Not specified" && <span>{product.projectHours}</span>}</div>
    <Link href={`/products/${product.handle}`}><h3>{product.title}</h3></Link>
    {product.rating > 0 && product.reviewCount > 0 && <div className="rating"><Star weight="fill"/><span>{product.rating}</span><small>({product.reviewCount})</small></div>}
    <strong>{price}</strong>
  </article>;
}
