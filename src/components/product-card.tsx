"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { getActivePurchasableVariant, getCurrencyVariant, isPurchasableVariant } from "@/lib/catalog-public";
import type { Product, ProductVariant } from "@/lib/types";
import { useCartStore } from "@/store/cart-store";

export function ProductCard({ product, variant: resolvedVariant }: { product: Product; variant?: ProductVariant | null }) {
  const addProduct = useCartStore((state) => state.addProduct);
  const variant = resolvedVariant === undefined ? getActivePurchasableVariant(product) ?? getCurrencyVariant(product) : resolvedVariant ?? undefined;
  const purchasable = isPurchasableVariant(variant);
  const price = purchasable && variant
    ? new Intl.NumberFormat("en-US", { style: "currency", currency: variant.price.currencyCode }).format(variant.price.amount)
    : "Unavailable";
  return <article className="product-card">
    <div className="product-image-wrap">
      <Link href={`/products/${product.handle}`}><Image src={product.image} alt={product.imageAlt} width={product.imageWidth} height={product.imageHeight}/></Link>
      {purchasable && (
        <button className="quick-add" onClick={() => variant && addProduct(product, variant)}>Quick add</button>
      )}
    </div>
    <div className="product-meta"><span>{product.categoryLabel}</span>{product.projectHours && <span>{product.projectHours}</span>}</div>
    <Link href={`/products/${product.handle}`}><h3>{product.title}</h3></Link>
    <strong>{price}</strong>
  </article>;
}
