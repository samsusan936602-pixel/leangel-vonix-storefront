import Link from "next/link";
import { merchant } from "@/config/merchant";

export default function PrivacyChoicesPage() {
  return <div className="standard-page narrow">
    <p className="eyebrow">{merchant.brandName}</p>
    <h1>Browse at your pace</h1>
    <p>Explore the collection and save your next project in your cart.</p>
    <Link href="/shop" className="button">Explore kits</Link>
  </div>;
}
