import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/product-detail";
import { catalog, getProduct } from "@/lib/catalog";
export function generateStaticParams(){return catalog.map(({handle})=>({handle}))}
export default async function ProductPage({params}:{params:Promise<{handle:string}>}){const {handle}=await params;const product=getProduct(handle);if(!product)notFound();return <ProductDetail product={product}/>}
