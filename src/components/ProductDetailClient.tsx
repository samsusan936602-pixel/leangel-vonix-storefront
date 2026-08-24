"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, ShoppingBag } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatPrice, getRelatedProducts } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { ReviewPreview } from "./ReviewPreview";
import { TrustBadges } from "./TrustBadges";
import { useStorefront } from "./StorefrontProvider";
import { WishlistButton } from "./WishlistButton";

export function ProductDetailClient({ product }: { product: Product }) {
  const { addLine, lastAddedLineId } = useStorefront();
  const primaryActionsRef = useRef<HTMLDivElement | null>(null);
  const [activeImage, setActiveImage] = useState(product.gallery[0]);
  const [showMobileSticky, setShowMobileSticky] = useState(false);
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries(product.options.map((option) => [option.name, option.values[0]]))
  );

  const selectedVariant = useMemo(() => {
    return (
      product.variants.find((variant) =>
        Object.entries(selected).every(([name, value]) => variant.optionValues[name] === value)
      ) ?? product.variants[0]
    );
  }, [product.variants, selected]);
  const variantImage = selectedVariant.variantImage;
  const wasJustAdded = lastAddedLineId === `${product.id}:${selectedVariant.id}`;

  useEffect(() => {
    setActiveImage(variantImage);
  }, [variantImage]);

  useEffect(() => {
    const node = primaryActionsRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return;
      setShowMobileSticky(!entry.isIntersecting && entry.boundingClientRect.bottom < 0);
    });

    observer.observe(node);
    return () => observer.disconnect();
  }, [product.id]);

  const related = getRelatedProducts(product);

  return (
    <main>
      <section className="pdp">
        <div className="pdp__gallery">
          <div className="pdp__main-image">
            <Image key={activeImage} className="pdp__main-photo" src={activeImage} alt={product.name} fill priority sizes="(max-width: 900px) 100vw, 52vw" />
          </div>
          <div className="pdp__thumbs" aria-label="Product gallery thumbnails">
            {product.gallery.map((image, index) => (
              <button
                className={activeImage === image ? "is-active" : ""}
                key={`${image}-${index}`}
                type="button"
                onClick={() => setActiveImage(image)}
                aria-label={`Show gallery image ${index + 1}`}
              >
                <Image src={image} alt="" fill sizes="88px" />
              </button>
            ))}
          </div>
        </div>

        <div className="pdp__purchase">
          <Link className="back-link" href={`/categories/${product.category.toLowerCase().replace(/\s+/g, "-")}`}>
            {product.category}
          </Link>
          <span className="micro">{product.brand} product</span>
          <h1>{product.name}</h1>
          <p>{product.description}</p>
          <div className="pdp__price">
            <strong>{formatPrice(selectedVariant.price)}</strong>
            {product.compareAt ? <span>{formatPrice(product.compareAt)}</span> : null}
          </div>
          <div className={`inventory-pill inventory-pill--${selectedVariant.inventoryStatus}`}>
            {selectedVariant.inventoryStatus === "in-stock"
              ? "In stock"
              : selectedVariant.inventoryStatus === "low-stock"
                ? "Low stock"
                : "Preorder preview"}
          </div>

          <div className="variant-groups">
            {product.options.map((option) => (
              <fieldset key={option.name}>
                <legend>{option.name}</legend>
                <div>
                  {option.values.map((value) => (
                    <button
                      type="button"
                      key={value}
                      className={selected[option.name] === value ? "is-selected" : ""}
                      onClick={() => setSelected((current) => ({ ...current, [option.name]: value }))}
                    >
                      {selected[option.name] === value ? <Check size={14} aria-hidden="true" /> : null}
                      {value}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          <div className="pdp__actions" ref={primaryActionsRef}>
            <button className={`button button--lime pdp__add ${wasJustAdded ? "is-added" : ""}`} type="button" aria-live="polite" onClick={() => addLine(product.id, selectedVariant.id)}>
              <ShoppingBag size={18} aria-hidden="true" />
              {wasJustAdded ? "Added" : "Add selected variant"}
            </button>
            <WishlistButton productId={product.id} />
          </div>

          <div className="pdp__promise">
            <ShieldCheck size={20} aria-hidden="true" />
            <span>Warranty covers manufacturing defects only. No injury-proof or tournament-result guarantee is made.</span>
          </div>
        </div>
      </section>

      <section className="pdp-story">
        <div>
          <span className="micro">Specs belong here</span>
          <h2>Options stay in controls, specs stay clear.</h2>
          <p>
            Product choices stay in the selector controls, while construction notes and care details stay in the spec table for quick comparison.
          </p>
        </div>
        <dl className="spec-table">
          {Object.entries(product.specs).map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          <div>
            <dt>USAP status</dt>
            <dd>{product.usapStatus}</dd>
          </div>
        </dl>
      </section>

      <section className="pdp-guide">
        <article>
          <span className="micro">Fit / grip guide</span>
          <h2>Start with grip comfort, then choose weight feel.</h2>
          <p>
            A smaller grip can feel easier to shape, while a larger grip can feel calmer for players who like a fuller handle. Weight class is a feel preference, not a guaranteed result.
          </p>
        </article>
        <article>
          <span className="micro">Inventory state</span>
          <h2>{selectedVariant.label}</h2>
          <p>
            This selected variant is marked {selectedVariant.inventoryStatus.replace("-", " ")} in the static catalog. Live stock requires a future backend.
          </p>
        </article>
      </section>

      <ReviewPreview productName={product.name} />

      <section className="pdp-qa">
        <div className="section-heading">
          <h2>Product Q&A preview</h2>
          <p>Common buying questions are shown as static guidance for the future support and PDP content model.</p>
        </div>
        <div className="content-grid content-grid--wide">
          {[
            ["Grip sizing", "Use the size guide as a starting point; comfort and hand feel should decide the final choice."],
            ["Weight class", "Weight feel is a preference and does not guarantee power, control, or injury prevention."],
            ["Shipping", "Stripe checkout confirms the selected shipping option and final tax before payment."],
            ["Warranty", "Coverage is limited to manufacturing defects and requires evidence review."],
            ["Return condition", "Unused, clean items with included accessories are the expected return baseline."]
          ].map(([title, body]) => (
            <article key={title}>
              <h2>{title}</h2>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <TrustBadges />

      <section className="section comparison-section">
        <div className="section-heading">
          <h2>Paddle comparison</h2>
          <p>Compare nearby paddle options by skill fit, play style, and starting price.</p>
        </div>
        <div className="comparison-table" role="table" aria-label="Paddle comparison">
          <div role="row">
            <strong role="columnheader">Model</strong>
            <strong role="columnheader">Skill</strong>
            <strong role="columnheader">Play style</strong>
            <strong role="columnheader">From</strong>
          </div>
          {getRelatedProducts(product)
            .filter((item) => item.category === "Paddles")
            .slice(0, 3)
            .map((item) => (
              <div role="row" key={item.id}>
                <span role="cell">{item.name}</span>
                <span role="cell">{item.skillLevel}</span>
                <span role="cell">{item.playStyle}</span>
                <span role="cell">{formatPrice(item.price)}</span>
              </div>
            ))}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <h2>Which paddle is right for you</h2>
          <p>Related recommendations are based on category, play style, and skill level in the local catalog.</p>
        </div>
        <div className="product-grid product-grid--compact">
          {related.map((item) => (
            <ProductCard product={item} compact key={item.id} />
          ))}
        </div>
      </section>

      <div className={`mobile-sticky-cta ${showMobileSticky ? "is-visible" : ""}`} aria-hidden={!showMobileSticky}>
        <span>{product.name}</span>
        <strong>{formatPrice(selectedVariant.price)}</strong>
        <button type="button" onClick={() => addLine(product.id, selectedVariant.id)}>
          {wasJustAdded ? "Added" : "Add"}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </main>
  );
}
