import Link from "next/link";

export default function ForgotPasswordPage() {
  return <div className="standard-page narrow">
    <p className="eyebrow">QUIET NATURE STUDIO</p>
    <h1>Find your next project</h1>
    <p>Browse creative projects and keep your selections in your cart.</p>
    <Link href="/shop" className="button">Explore kits</Link>
  </div>;
}
