import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/product-detail";
import { RelatedProducts } from "@/components/related-products";
import { catalog, getProduct } from "@/lib/catalog";
import { getRelatedProducts } from "@/lib/product-discovery";

export function generateStaticParams() {
  return catalog.map(({ handle }) => ({ handle }));
}

export default async function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const product = getProduct(handle);
  if (!product) notFound();
  const relatedProducts = getRelatedProducts(product, 4);
  return <>
    <ProductDetail product={product} />
    <RelatedProducts categoryLabel={product.categoryLabel} products={relatedProducts} />
  </>;
}
