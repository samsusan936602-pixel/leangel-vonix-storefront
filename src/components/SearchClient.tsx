"use client";

import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { categories, categoryToSlug, formatPrice, products } from "@/lib/catalog";
import type { ProductCategory } from "@/lib/types";
import { ProductCard } from "./ProductCard";

type PriceRange = "all" | "under-50" | "50-100" | "100-180" | "180-plus";

const popularSearches = ["carbon paddle", "outdoor balls", "court bag", "overgrip", "training net"];

export function SearchClient() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | ProductCategory>("all");
  const [priceRange, setPriceRange] = useState<PriceRange>("all");
  const [isUpdating, setIsUpdating] = useState(false);

  const markUpdating = (update: () => void) => {
    setIsUpdating(true);
    update();
    window.setTimeout(() => setIsUpdating(false), 220);
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((product) =>
        q
          ? [product.brand, product.name, product.category, product.tagline, product.description, product.playStyle, product.skillLevel]
              .join(" ")
              .toLowerCase()
              .includes(q)
          : true
      )
      .filter((product) => (category === "all" ? true : product.category === category))
      .filter((product) => {
        if (priceRange === "under-50") return product.price < 50;
        if (priceRange === "50-100") return product.price >= 50 && product.price <= 100;
        if (priceRange === "100-180") return product.price > 100 && product.price <= 180;
        if (priceRange === "180-plus") return product.price > 180;
        return true;
      });
  }, [category, priceRange, query]);

  const activeFilters = [
    query.trim() ? { label: `Search: ${query.trim()}`, clear: () => setQuery("") } : null,
    category !== "all" ? { label: category, clear: () => setCategory("all") } : null,
    priceRange !== "all" ? { label: `Price: ${priceRange.replace("-", " ")}`, clear: () => setPriceRange("all") } : null
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const recommendations = products.filter((product) => product.bestSeller).slice(0, 3);

  return (
    <main>
      <section className="subpage-hero search-hero">
        <div>
          <span className="micro">Search</span>
          <h1>Find your court setup.</h1>
          <p>Search paddles, kits, balls, bags, training gear, and off-court layers with local static filters.</p>
        </div>
      </section>

      <section className="search-workbench" aria-label="Search products">
        <label className="search-field">
          <Search size={18} aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => markUpdating(() => setQuery(event.target.value))}
            placeholder="Search LEANGEL VONIX gear"
            aria-label="Search query"
          />
        </label>
        <label>
          Category
          <select value={category} onChange={(event) => markUpdating(() => setCategory(event.target.value as "all" | ProductCategory))}>
            <option value="all">All categories</option>
            {categories.map((item) => (
              <option value={item} key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label>
          Price range
          <select value={priceRange} onChange={(event) => markUpdating(() => setPriceRange(event.target.value as PriceRange))}>
            <option value="all">All prices</option>
            <option value="under-50">Under $50</option>
            <option value="50-100">$50 to $100</option>
            <option value="100-180">$100 to $180</option>
            <option value="180-plus">$180+</option>
          </select>
        </label>
      </section>

      <section className="popular-searches" aria-label="Popular searches">
        <strong>Popular searches</strong>
        {popularSearches.map((term) => (
          <button type="button" key={term} onClick={() => markUpdating(() => setQuery(term))}>
            {term}
          </button>
        ))}
      </section>

      {activeFilters.length > 0 ? (
        <section className="active-filter-chips" aria-label="Active search filters">
          {activeFilters.map((filter) => (
            <button key={filter.label} type="button" onClick={() => markUpdating(filter.clear)}>
              {filter.label}
              <span aria-hidden="true">×</span>
            </button>
          ))}
        </section>
      ) : null}

      <section className="section">
        {results.length > 0 ? (
          <>
            <div className="section-heading">
              <h2>{results.length} results</h2>
              <p>Prices start at {formatPrice(Math.min(...results.map((product) => product.price)))} in this local preview.</p>
            </div>
            <div className="product-grid results-grid" data-updating={isUpdating ? "true" : "false"}>
              {results.slice(0, 12).map((product) => (
                <ProductCard product={product} key={product.id} />
              ))}
            </div>
          </>
        ) : (
          <div className="empty-state empty-state--page">
            <h2>No products match that search</h2>
            <p>Try a popular search, clear the category filter, or browse the paddle collection.</p>
            <div className="recommendation-row">
              {recommendations.map((product) => (
                <Link href={`/products/${product.slug}`} key={product.id}>
                  {product.name}
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              ))}
            </div>
            <Link className="button button--lime" href={`/categories/${categoryToSlug("Paddles")}`}>
              Shop paddles
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
