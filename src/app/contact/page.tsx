import Link from "next/link";

export default function ContactPage() {
  return <div className="standard-page narrow">
    <p className="eyebrow">QUIET NATURE STUDIO</p>
    <h1>Keep exploring</h1>
    <p>Browse the collection and find a creative project for your next quiet moment.</p>
    <Link href="/shop" className="button">Explore kits</Link>
  </div>;
}
