import React from "react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./product-card";

export function RelatedProducts({ categoryLabel, products }: { categoryLabel: string; products: Product[] }) {
  if (products.length === 0) return null;
  return <section className="related-products" aria-labelledby="related-products-title">
    <div className="related-products-heading">
      <h2 id="related-products-title">More in {categoryLabel}</h2>
    </div>
    <div className="related-products-grid">
      {products.map((product) => <ProductCard key={product.handle} product={product} />)}
    </div>
  </section>;
}
