import catalogData from "@/data/real-catalog.json";
import { toPublicProduct } from "./catalog-public";
import type { CatalogProduct, CraftCategory, Product } from "./types";

const categoryLabels: Record<CraftCategory, string> = {
  crochet: "Crochet",
  embroidery: "Embroidery",
  painting: "Painting",
  clay: "Clay Craft",
  bookbinding: "Bookbinding",
};

const rawCatalog = catalogData as CatalogProduct[];
export const catalogDataForTesting = rawCatalog;
export const catalog: Product[] = rawCatalog.map(toPublicProduct);

export function getProductsByCategory(category: CraftCategory): Product[] {
  return catalog.filter((product) => product.category === category);
}

export function getFeaturedProducts(limit = 5): Product[] {
  return (Object.keys(categoryLabels) as CraftCategory[])
    .map((category) => catalog.find((product) => product.category === category && product.featured)!)
    .slice(0, limit);
}

export function getProduct(handle: string): Product | undefined {
  return catalog.find((product) => product.handle === handle);
}

export const categories = (Object.entries(categoryLabels) as [CraftCategory, string][]).map(([slug, label]) => ({
  slug,
  label,
  image: catalog.find((product) => product.category === slug)?.image ?? "",
}));
