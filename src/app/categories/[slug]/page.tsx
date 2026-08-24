import { notFound } from "next/navigation";
import { CategoryClient } from "@/components/CategoryClient";
import { categories, categoryFromSlug, categoryToSlug } from "@/lib/catalog";

export function generateStaticParams() {
  return categories.map((category) => ({ slug: categoryToSlug(category) }));
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = categoryFromSlug(slug);
  if (!category) notFound();
  return <CategoryClient category={category} />;
}
