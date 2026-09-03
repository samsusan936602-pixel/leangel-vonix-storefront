import { ShopGrid } from "@/components/shop-grid";
import { catalog } from "@/lib/catalog";
export const metadata = { title: "Shop Adult Craft Kits" };
export default function ShopPage(){return <ShopGrid products={catalog}/>}
