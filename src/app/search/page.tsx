"use client";

import { useState } from "react";
import { ProductCard } from "@/components/product-card";
import { catalog } from "@/lib/catalog";

export default function SearchPage() {
  const [q, setQ] = useState("");
  const results = q
    ? catalog
      .filter((product) => (
        product.title + product.categoryLabel + (product.materials ?? []).join(" ")
      ).toLowerCase().includes(q.toLowerCase()))
      .slice(0, 20)
    : [];

  return <div className="standard-page">
    <p className="eyebrow">SEARCH THE STUDIO</p>
    <h1>What would you like to make?</h1>
    <label className="big-search">
      <span className="sr-only">Search products</span>
      <input autoFocus value={q} onChange={(event) => setQ(event.target.value)} placeholder="Try “embroidery” or “beginner”" />
    </label>
    {q && <p className="result-count">{results.length} results</p>}
    <div className="product-grid shop-products">
      {results.map((product) => <ProductCard key={product.id} product={product} />)}
    </div>
  </div>;
}
