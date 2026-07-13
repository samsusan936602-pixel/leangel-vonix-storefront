"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check } from "@phosphor-icons/react";
import { getDefaultPurchasableVariant, getVerifiedOptionGroups, getVerifiedVariantLabel, isPurchasableVariant } from "@/lib/catalog-public";
import type { Product } from "@/lib/types";
import { useCartStore } from "@/store/cart-store";

export function ProductDetail({ product }: { product: Product }) {
  const add = useCartStore((state) => state.addProduct);
  const variants = product.variants;
  const optionGroups = getVerifiedOptionGroups(product);
  const defaultVariant = getDefaultPurchasableVariant(product);
  const [selectedId, setSelectedId] = useState(defaultVariant?.id ?? "");
  const variant = variants.find((item) => item.id === selectedId) ?? defaultVariant;
  const purchasable = isPurchasableVariant(variant) && product.availability === "available";
  const price = variant
    ? new Intl.NumberFormat("en-US", { style: "currency", currency: variant.price.currencyCode }).format(variant.price.amount)
    : "Unavailable";
  const hasSkill = Boolean(product.skillLevel);
  const hasTime = Boolean(product.projectHours);
  const hasVariantChoice = variants.length > 1 || Boolean(variant && variant.title !== "Default" && Object.keys(variant.selectedOptions).length > 0);

  return <div className="product-page">
    <div className="breadcrumbs"><Link href="/shop">Shop</Link><span>/</span><Link href={`/shop/${product.category}`}>{product.categoryLabel}</Link><span>/</span><span>{product.title}</span></div>
    <div className="product-layout">
      <div className="product-gallery">
        <Image src={product.image} alt={product.imageAlt} width={product.imageWidth} height={product.imageHeight} priority />
      </div>
      <section className="product-info">
        <p className="eyebrow">{product.categoryLabel}{hasSkill && ` · ${product.skillLevel?.replace("-", " ")}`}</p>
        <h1>{product.title}</h1>
        <p className="detail-price">{price}</p>
        {variant && <p className="variant-sku"><strong>SKU</strong><span>{variant.sku}</span></p>}
        {product.tagline && <p className="tagline">{product.tagline}</p>}
        {(hasSkill || hasTime) && <div className="detail-facts">
          {hasSkill && <span><strong>Skill level</strong>{product.skillLevel?.replace("-", " ")}</span>}
          {hasTime && <span><strong>Project time</strong>{product.projectHours}</span>}
        </div>}
        {hasVariantChoice && <fieldset className="variant-options">
          <legend>Options</legend>
          {optionGroups.length > 0 && <div className="variant-option-groups">
            {optionGroups.map((group) => <span key={group.name}><strong>{group.name}</strong>{group.values.join(", ")}</span>)}
          </div>}
          <div className="variant-option-list">
            {variants.map((option) => <button
              key={option.id}
              type="button"
              className="variant-choice"
              aria-pressed={option.id === variant?.id}
              disabled={!isPurchasableVariant(option) || product.availability !== "available"}
              onClick={() => setSelectedId(option.id)}
            >{option.id === variant?.id && <Check aria-hidden="true" />} {getVerifiedVariantLabel(option)}</button>)}
          </div>
        </fieldset>}
        <div className="buy-row">
          <button className="button" onClick={() => variant && add(product, variant)} disabled={!purchasable}>
            {purchasable ? `Add to cart · ${price}` : "Unavailable"}
          </button>
        </div>
        {Boolean(product.includes?.length) && <details open><summary>Included</summary><ul>{product.includes?.map((item) => <li key={item}>{item}</li>)}</ul></details>}
        {Boolean(product.materials?.length) && <details><summary>Materials</summary><p>{product.materials?.join(", ")}</p></details>}
      </section>
    </div>
  </div>;
}
