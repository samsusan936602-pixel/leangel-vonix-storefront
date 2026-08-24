import Link from "next/link";
import { merchant } from "@/config/merchant";

export default function PrivacyChoicesPage() {
  return <div className="standard-page narrow">
    <p className="eyebrow">{merchant.brandName}</p>
    <h1>Privacy choices</h1>
    <p>Review how {merchant.brandName} handles personal information and how to exercise available privacy rights.</p>
    <Link href="/policies/privacy" className="button">Review Privacy Policy</Link>
  </div>;
}
