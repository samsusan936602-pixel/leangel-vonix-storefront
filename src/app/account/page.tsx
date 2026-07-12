import Link from "next/link";

export default function AccountPage() {
  return <div className="standard-page narrow">
    <p className="eyebrow">QUIET NATURE STUDIO</p>
    <h1>Keep making</h1>
    <p>Explore the collection and save your next project in your cart.</p>
    <Link href="/shop" className="button">Explore kits</Link>
  </div>;
}
