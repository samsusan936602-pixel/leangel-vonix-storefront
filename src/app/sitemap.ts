import type { MetadataRoute } from "next";
import { categoryToSlug, products, categories } from "@/lib/catalog";
import { policies } from "@/lib/policies";

const baseUrl = "https://leangelvonix.example";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: baseUrl },
    { url: `${baseUrl}/checkout` },
    { url: `${baseUrl}/policies` },
    ...categories.map((category) => ({ url: `${baseUrl}/categories/${categoryToSlug(category)}` })),
    ...products.map((product) => ({ url: `${baseUrl}/products/${product.slug}` })),
    ...policies.map((policy) => ({ url: `${baseUrl}/policies/${policy.slug}` }))
  ];
}
