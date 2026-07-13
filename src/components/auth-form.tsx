import Link from "next/link";
import { merchant } from "@/config/merchant";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  return <div className="auth-card">
    <p className="eyebrow">{merchant.brandName}</p>
    <h1>{mode === "login" ? "Keep making" : "Find your next project"}</h1>
    <p>Explore the collection and save your next project in your cart.</p>
    <Link href="/shop" className="button button-full">Explore kits</Link>
  </div>;
}
