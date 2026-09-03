"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check } from "@phosphor-icons/react";
import { merchant } from "@/config/merchant";
import { formatVariantPrice, getCurrencyVariant, getDefaultPurchasableVariant, getVerifiedOptionGroups, getVerifiedVariantLabel, isPurchasableVariant } from "@/lib/catalog-public";
import type { Product } from "@/lib/types";
import { useCartStore } from "@/store/cart-store";
import { ProductMediaViewer } from "./product-media-viewer";

export function ProductDetail({ product }: { product: Product }) {
  const add = useCartStore((state) => state.addProduct);
  const variants = product.variants;
  const optionGroups = getVerifiedOptionGroups(product);
  const initialVariant = getDefaultPurchasableVariant(product) ?? getCurrencyVariant(product);
  const [selectedId, setSelectedId] = useState(initialVariant?.id ?? "");
  const variant = variants.find((item) => item.id === selectedId) ?? initialVariant;
  const purchasable = isPurchasableVariant(variant) && product.availability === "available";
  const price = formatVariantPrice(variant);
  const hasSkill = Boolean(product.skillLevel);
  const hasTime = Boolean(product.projectHours);
  const hasVariantChoice = variants.length > 1 || Boolean(variant && variant.title !== "Default" && Object.keys(variant.selectedOptions).length > 0);
  const serviceCountry = merchant.serviceCountries.join(", ");
  const returnWindow = merchant.returnWindowDays;
  const description = product.tagline || product.description;

  return <div className="product-page">
    <header className="product-heading-band">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/shop">Shop</Link><span aria-hidden="true">/</span>
        <Link href={`/shop/${product.category}`}>{product.categoryLabel}</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{product.title}</span>
      </nav>
      <p className="eyebrow">{product.categoryLabel}</p>
      <h1>{product.title}</h1>
    </header>

    <div className="product-workshop">
      <div className="product-gallery">
        <ProductMediaViewer
          src={product.image}
          alt={product.imageAlt}
          width={product.imageWidth}
          height={product.imageHeight}
          priority
        />
      </div>
      <section className="product-ledger" aria-label="Product purchase information">
        <div className="product-purchase-summary">
          <div className="detail-commerce-state">
            {price && <p className="detail-price">{price}</p>}
            <p className={`detail-availability ${purchasable ? "is-available" : "is-unavailable"}`}>
              {purchasable ? "Available" : "Currently unavailable"}
            </p>
          </div>

          {purchasable && variant ? <div className="buy-row">
            <button className="button" onClick={() => add(product, variant)}>{`Add to cart · ${price}`}</button>
          </div> : <p className="unavailable-panel">Currently unavailable</p>}

          {variant && <p className="variant-sku"><strong>Product reference</strong><span>{variant.sku}</span></p>}
        </div>

        <div className="product-narrative">
          {description && <p className="tagline">{description}</p>}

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

          {Boolean(product.includes?.length) && <details aria-label="Included"><summary>Included</summary><ul>{product.includes?.map((item) => <li key={item}>{item}</li>)}</ul></details>}
          {Boolean(product.materials?.length) && <details aria-label="Materials"><summary>Materials</summary><p>{product.materials?.join(", ")}</p></details>}

          <details className="service-disclosure" aria-label="Shipping and returns">
            <summary>Shipping and returns</summary>
            <div className="service-disclosure-content">
              <p><strong>{serviceCountry} service</strong></p>
              <p>Return requests within {returnWindow} calendar days after delivery</p>
              <p><Link href="/policies/shipping">Shipping Policy</Link><Link href="/policies/refund">Returns and Refunds</Link></p>
            </div>
          </details>
        </div>
      </section>
    </div>
  </div>;
}
