"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Heart, Star } from "@phosphor-icons/react";
import type { Product } from "@/lib/types";
import { useCartStore } from "@/store/cart-store";

export function ProductDetail({ product }: { product: Product }) {
  const add = useCartStore((state) => state.addProduct);
  const variant = product.variants[0];
  const price = new Intl.NumberFormat("en-US", { style: "currency", currency: variant.price.currencyCode }).format(variant.price.amount);
  const hasRating = product.rating > 0 && product.reviewCount > 0;
  const hasSkill = product.skillLevel !== "not-specified";
  const hasTime = product.projectHours !== "Not specified";
  const hasVariantChoice = variant.title !== "Default" && Object.keys(variant.selectedOptions).length > 0;

  return <div className="product-page">
    <div className="breadcrumbs"><Link href="/shop">Shop</Link><span>/</span><Link href={`/shop/${product.category}`}>{product.categoryLabel}</Link><span>/</span><span>{product.title}</span></div>
    <div className="product-layout">
      <div className="product-gallery">
        <Image src={product.image} alt={product.imageAlt} width={product.imageWidth} height={product.imageHeight} priority />
        <div className="gallery-note">Product image from the original public listing · Usage permission pending before launch</div>
      </div>
      <section className="product-info">
        <p className="eyebrow">{product.categoryLabel}{hasSkill && ` · ${product.skillLevel.replace("-", " ")}`}</p>
        <h1>{product.title}</h1>
        {hasRating && <div className="detail-rating"><span>{Array.from({ length: 5 }).map((_, index) => <Star key={index} weight="fill" />)}</span><span>{product.rating} ({product.reviewCount} reviews)</span></div>}
        <p className="detail-price">{price}</p>
        {product.tagline && <p className="tagline">{product.tagline}</p>}
        {(hasSkill || hasTime) && <div className="detail-facts">
          {hasSkill && <span><strong>Skill level</strong>{product.skillLevel.replace("-", " ")}</span>}
          {hasTime && <span><strong>Project time</strong>{product.projectHours}</span>}
        </div>}
        {hasVariantChoice && <fieldset><legend>Option</legend><button className="variant-choice" aria-pressed="true"><Check /> {variant.title}</button></fieldset>}
        <div className="buy-row"><button className="button" onClick={() => add(product)} disabled={!variant.availableForSale}>{variant.availableForSale ? `Add to cart · ${price}` : "Unavailable"}</button><button className="save-detail" aria-label="Save to wishlist"><Heart /></button></div>
        <p className="source-note">Catalog details were captured from the seller’s public listing on {new Date(product.source.fetchedAt).toLocaleDateString("en-US")}. <a href={product.source.pageUrl} target="_blank" rel="noreferrer">View original product page</a>.</p>
        {product.includes.length > 0 && <details open><summary>Included</summary><ul>{product.includes.map((item) => <li key={item}>{item}</li>)}</ul></details>}
        {product.materials.length > 0 && <details><summary>Materials</summary><p>{product.materials.join(", ")}</p></details>}
      </section>
    </div>
  </div>;
}
