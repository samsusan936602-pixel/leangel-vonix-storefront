import { notFound } from "next/navigation";
import { ShopGrid } from "@/components/shop-grid";
import { categories, getProductsByCategory } from "@/lib/catalog";
import type { CraftCategory } from "@/lib/types";
export function generateStaticParams(){return categories.map(({slug})=>({category:slug}))}
export default async function CategoryPage({params}:{params:Promise<{category:string}>}){const {category}=await params;const found=categories.find((item)=>item.slug===category);if(!found)notFound();return <ShopGrid products={getProductsByCategory(category as CraftCategory)} title={`${found.label} kits`}/>}
