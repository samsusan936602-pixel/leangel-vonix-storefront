"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useMemo, useState } from "react";
import { categories, categoryToSlug, getProductsByCategory, playStyles, skillLevels } from "@/lib/catalog";
import type { PlayStyle, ProductCategory, SkillLevel } from "@/lib/types";
import { ProductCard } from "./ProductCard";

type SortMode = "featured" | "price-low" | "price-high";
type PriceRange = "all" | "under-50" | "50-100" | "100-180" | "180-plus";

export function CategoryClient({ category }: { category: ProductCategory }) {
  const [sortMode, setSortMode] = useState<SortMode>("featured");
  const [onlyReady, setOnlyReady] = useState(false);
  const [priceRange, setPriceRange] = useState<PriceRange>("all");
  const [skillLevel, setSkillLevel] = useState<"all" | SkillLevel>("all");
  const [playStyle, setPlayStyle] = useState<"all" | PlayStyle>("all");
  const [isUpdating, setIsUpdating] = useState(false);

  const markUpdating = (update: () => void) => {
    setIsUpdating(true);
    update();
    window.setTimeout(() => setIsUpdating(false), 220);
  };

  const productList = useMemo(() => {
    const base = getProductsByCategory(category)
      .filter((product) =>
        onlyReady ? product.variants.some((variant) => variant.inventoryStatus === "in-stock") : true
      )
      .filter((product) => {
        if (priceRange === "under-50") return product.price < 50;
        if (priceRange === "50-100") return product.price >= 50 && product.price <= 100;
        if (priceRange === "100-180") return product.price > 100 && product.price <= 180;
        if (priceRange === "180-plus") return product.price > 180;
        return true;
      })
      .filter((product) => (skillLevel === "all" ? true : product.skillLevel === skillLevel))
      .filter((product) => (playStyle === "all" ? true : product.playStyle === playStyle));

    return [...base].sort((a, b) => {
      if (sortMode === "price-low") return a.price - b.price;
      if (sortMode === "price-high") return b.price - a.price;
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
  }, [category, onlyReady, playStyle, priceRange, skillLevel, sortMode]);

  const resetFilters = () => {
    markUpdating(() => {
      setOnlyReady(false);
      setPriceRange("all");
      setSkillLevel("all");
      setPlayStyle("all");
      setSortMode("featured");
    });
  };

  const activeFilters = [
    onlyReady ? { label: "In stock", clear: () => setOnlyReady(false) } : null,
    priceRange !== "all" ? { label: `Price: ${priceRange.replace("-", " ")}`, clear: () => setPriceRange("all") } : null,
    skillLevel !== "all" ? { label: skillLevel, clear: () => setSkillLevel("all") } : null,
    playStyle !== "all" ? { label: playStyle, clear: () => setPlayStyle("all") } : null
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const recommendations = getProductsByCategory(category).slice(0, 3);

  return (
    <main>
      <section className="subpage-hero">
        <div>
          <span className="micro">Category</span>
          <h1>{category}</h1>
          <p>Browse clean product records with real shopper options, stable imagery, and backend-ready data boundaries.</p>
        </div>
        <div className="subpage-hero__links">
          {categories.map((item) => (
            <Link className={item === category ? "is-active" : ""} href={`/categories/${categoryToSlug(item)}`} key={item}>
              {item}
            </Link>
          ))}
        </div>
      </section>

      <section className="category-toolbar">
        <div>
          <strong>{productList.length}</strong>
          <span> products</span>
        </div>
        <label>
          <input type="checkbox" checked={onlyReady} onChange={(event) => markUpdating(() => setOnlyReady(event.target.checked))} />
          In-stock variants only
        </label>
        <label>
          Price range
          <select value={priceRange} onChange={(event) => markUpdating(() => setPriceRange(event.target.value as PriceRange))} aria-label="Price range">
            <option value="all">All prices</option>
            <option value="under-50">Under $50</option>
            <option value="50-100">$50 to $100</option>
            <option value="100-180">$100 to $180</option>
            <option value="180-plus">$180+</option>
          </select>
        </label>
        <label>
          Skill level
          <select value={skillLevel} onChange={(event) => markUpdating(() => setSkillLevel(event.target.value as "all" | SkillLevel))} aria-label="Skill level">
            <option value="all">All skill levels</option>
            {skillLevels.map((level) => (
              <option value={level} key={level}>{level}</option>
            ))}
          </select>
        </label>
        <label>
          Play style
          <select value={playStyle} onChange={(event) => markUpdating(() => setPlayStyle(event.target.value as "all" | PlayStyle))} aria-label="Play style">
            <option value="all">All play styles</option>
            {playStyles.map((style) => (
              <option value={style} key={style}>{style}</option>
            ))}
          </select>
        </label>
        <select value={sortMode} onChange={(event) => markUpdating(() => setSortMode(event.target.value as SortMode))} aria-label="Sort products">
          <option value="featured">Featured</option>
          <option value="price-low">Price low to high</option>
          <option value="price-high">Price high to low</option>
        </select>
      </section>

      {activeFilters.length > 0 ? (
        <section className="active-filter-chips" aria-label="Active filters">
          {activeFilters.map((filter) => (
            <button key={filter.label} type="button" onClick={() => markUpdating(filter.clear)}>
              {filter.label}
              <span aria-hidden="true">×</span>
            </button>
          ))}
          <button type="button" onClick={resetFilters}>Clear all</button>
        </section>
      ) : null}

      <section className="section">
        {productList.length > 0 ? (
          <div className="product-grid results-grid" data-updating={isUpdating ? "true" : "false"}>
            {productList.map((product) => (
              <ProductCard product={product} key={product.id} />
            ))}
          </div>
        ) : (
          <div className="empty-state empty-state--page">
            <h2>No products match this filter</h2>
            <p>Recommended reset: clear price, skill, play style, and inventory filters to see the full category.</p>
            <div className="recommendation-row">
              {recommendations.map((product) => (
                <Link href={`/products/${product.slug}`} key={product.id}>
                  {product.name}
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              ))}
            </div>
            <button className="button button--lime" type="button" onClick={resetFilters}>
              Reset filters
            </button>
          </div>
        )}
      </section>

      <section className="next-action">
        <span>Need a setup instead of one item?</span>
        <Link href="/categories/training-kits">
          View training kits
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>
    </main>
  );
}
