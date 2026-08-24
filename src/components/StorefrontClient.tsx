"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, TimerReset, Truck } from "lucide-react";
import { useMemo, useState } from "react";
import {
  categories,
  categoryToSlug,
  formatPrice,
  getBestSellers,
  getFeaturedProducts,
  getNewArrivals,
  products,
  skillLevels
} from "@/lib/catalog";
import type { PlayStyle, ProductCategory, SkillLevel } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { useStorefront } from "./StorefrontProvider";

export function StorefrontClient() {
  const { addLine } = useStorefront();
  const [activeCategory, setActiveCategory] = useState<ProductCategory>("Paddles");
  const [kitStyle, setKitStyle] = useState<PlayStyle>("Control");
  const [finderSkill, setFinderSkill] = useState<SkillLevel>("Club regular");
  const featured = getFeaturedProducts();
  const bestSellers = getBestSellers();
  const newArrivals = getNewArrivals();
  const activeProducts = useMemo(
    () => products.filter((product) => product.category === activeCategory).slice(0, 4),
    [activeCategory]
  );
  const heroProduct = featured[0];
  const kit = products.find((product) => product.kit) ?? featured[0];
  const kitPaddle =
    products.find((product) => product.category === "Paddles" && product.playStyle === kitStyle) ??
    products.find((product) => product.category === "Paddles") ??
    heroProduct;
  const kitBag = products.find((product) => product.category === "Bags") ?? kit;
  const kitBalls = products.find((product) => product.category === "Balls") ?? kit;
  const bundleSubtotal = kitPaddle.price + kitBag.price + kitBalls.price;
  const bundlePreview = Math.round(bundleSubtotal * 0.9);
  const finderPick =
    products.find((product) => product.category === "Paddles" && product.skillLevel === finderSkill) ?? heroProduct;
  const editorialPaddle = products.find((product) => product.category === "Paddles") ?? heroProduct;

  return (
    <main>
      <section className="hero">
        <div className="hero__copy">
          <h1>Built for fast hands and clean court style.</h1>
          <p>
            Premium pickleball paddles, training setups, balls, bags, and court layers for players who care how the rally feels.
          </p>
          <div className="hero__actions">
            <Link className="button button--lime" href="/categories/paddles">
              Shop paddles
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link className="button button--ghost" href={`/products/${kit.slug}`}>
              Build a court kit
            </Link>
          </div>
        </div>
        <div className="hero__media">
          <Image className="hero__image" src="/images/generated/hero-paddle-court-leangel-vonix.png" alt="LEANGEL VONIX carbon paddle on a pickleball court" fill priority sizes="(max-width: 900px) 100vw, 58vw" />
        </div>
        <div className="hero__product-strip">
          <span>{heroProduct.name}</span>
          <strong>{formatPrice(heroProduct.price)}</strong>
          <button type="button" onClick={() => addLine(heroProduct.id, heroProduct.variants[0].id)}>
            Quick add
          </button>
        </div>
      </section>

      <section className="category-rail" aria-label="Shop by category">
        {categories.map((category) => (
          <Link href={`/categories/${categoryToSlug(category)}`} key={category}>
            <span>{category}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        ))}
      </section>

      <section className="section featured-section">
        <div className="section-heading">
          <h2>Best sellers</h2>
          <p>High-intent gear for the first cart: paddle, balls, grip, bag, kit, and court layer.</p>
        </div>
        <div className="product-grid">
          {bestSellers.map((product) => (
            <ProductCard product={product} key={product.id} />
          ))}
        </div>
      </section>

      <section className="section featured-section section--tight">
        <div className="section-heading">
          <h2>New arrivals</h2>
          <p>Fresh court builds with preorder and low-stock states surfaced at the variant level.</p>
        </div>
        <div className="product-grid product-grid--compact">
          {newArrivals.map((product) => (
            <ProductCard product={product} key={product.id} compact />
          ))}
        </div>
      </section>

      <section className="section featured-section">
        <div className="section-heading">
          <h2>Featured collections</h2>
          <p>Cards keep media, specs, controls, and CTA rows locked so the grid stays calm while the products vary.</p>
        </div>
        <div className="product-grid">
          {featured.map((product) => (
            <ProductCard product={product} key={product.id} />
          ))}
        </div>
      </section>

      <section className="kit-band">
        <div className="kit-band__media">
          <Image src="/images/generated/starter-kit-leangel-vonix.png" alt="LEANGEL VONIX pickleball kit with paddle, bag, balls, and grip tape" fill sizes="(max-width: 900px) 100vw, 48vw" loading="eager" />
        </div>
        <div className="kit-band__copy">
          <span className="micro">Build your kit</span>
          <h2>Everything for the first club night.</h2>
          <p>{kit.description}</p>
          <div className="tab-list tab-list--left" role="tablist" aria-label="Build-your-kit configurator">
            {(["Control", "Power", "All-court"] as PlayStyle[]).map((style) => (
              <button type="button" key={style} aria-selected={kitStyle === style} onClick={() => setKitStyle(style)}>
                {style}
              </button>
            ))}
          </div>
          <div className="kit-band__specs">
            <span>{kitPaddle.name}</span>
            <span>{kitBalls.name}</span>
            <span>{kitBag.name}</span>
            <span>Court essential</span>
          </div>
          <div className="bundle-preview">
            <strong>Bundle discount preview</strong>
            <span>{formatPrice(bundleSubtotal)} separately</span>
            <b>{formatPrice(bundlePreview)} preview bundle</b>
          </div>
          <button className="button button--lime" type="button" onClick={() => addLine(kit.id, kit.variants[0].id)}>
            Add kit
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </section>

      <section className="finder-band" id="paddle-finder">
        <div>
          <span className="micro">Paddle finder</span>
          <h2>Choose by skill level, then tune the variant.</h2>
          <p>Skill selection is a local guide only. It recommends a starting point without claiming guaranteed performance.</p>
          <div className="tab-list tab-list--left" role="tablist" aria-label="Skill-level selector">
            {skillLevels.map((level) => (
              <button type="button" key={level} aria-selected={finderSkill === level} onClick={() => setFinderSkill(level)}>
                {level}
              </button>
            ))}
          </div>
        </div>
        <article className="finder-card">
          <span>{finderPick.playStyle}</span>
          <h3>{finderPick.name}</h3>
          <p>{finderPick.tagline}</p>
          <Link className="button button--dark" href={`/products/${finderPick.slug}`}>
            View recommendation
          </Link>
        </article>
      </section>

      <section className="section court-tabs">
        <div className="section-heading section-heading--center">
          <h2>Shop by rally need</h2>
          <p>Every control on the surface works in the static build and keeps the backend interface ready.</p>
        </div>
        <div className="tab-list" role="tablist" aria-label="Product categories">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={activeCategory === category}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
        <div className="product-grid product-grid--compact">
          {activeProducts.map((product) => (
            <ProductCard product={product} key={product.id} compact />
          ))}
        </div>
      </section>

      <section className="tech-story">
        <div className="tech-story__copy">
          <span className="micro">Editorial court guide</span>
          <h2>Carbon face, polymer core, stable edge.</h2>
          <p>
            The product page separates selectable variants from specifications, so shoppers never have to decode options hidden in body copy.
          </p>
          <Link className="button button--dark" href={`/products/${editorialPaddle.slug}`}>
            View paddle detail
          </Link>
        </div>
        <div className="tech-story__image">
          <Image src="/images/generated/paddle-tech-leangel-vonix.png" alt="Exploded view of a LEANGEL VONIX pickleball paddle construction" fill sizes="(max-width: 900px) 100vw, 52vw" loading="eager" />
        </div>
      </section>

      <section className="trust-band">
        <div>
          <Truck size={22} aria-hidden="true" />
          <strong>FTC-aware shipping</strong>
          <span>Delay notice and refund paths are written into policy.</span>
        </div>
        <div>
          <ShieldCheck size={22} aria-hidden="true" />
          <strong>Clear warranty</strong>
          <span>No injury-proof or result-guarantee claims.</span>
        </div>
        <div>
          <TimerReset size={22} aria-hidden="true" />
          <strong>7-day returns</strong>
          <span>Condition, refund, and excluded item rules are visible.</span>
        </div>
        <div>
          <Sparkles size={22} aria-hidden="true" />
          <strong>Backend-ready</strong>
          <span>Adapters and contracts are isolated from UI.</span>
        </div>
      </section>
    </main>
  );
}
