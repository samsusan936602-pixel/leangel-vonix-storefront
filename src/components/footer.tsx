import Link from "next/link";
import { merchant } from "@/config/merchant";

export function Footer() {
  return <footer>
    <div className="footer-main"><div className="footer-brand"><h2>{merchant.brandName}</h2><span>{merchant.legalName}</span><p>Creative projects across crochet, embroidery, painting, clay craft, and bookbinding.</p></div>
    <div><h3>SHOP</h3><Link href="/shop">All Kits</Link></div>
    <div><h3>HELP</h3><Link href="/faq">FAQ</Link><Link href="/contact">Contact Us</Link><Link href="/accessibility">Accessibility</Link></div>
    <div><h3>LEGAL</h3><Link href="/policies/privacy">Privacy Policy</Link><Link href="/policies/terms">Terms of Use</Link></div></div>
    <div className="footer-bottom"><span>{"\u00A9"} 2026 {merchant.brandName}</span><span>Creative projects for adults</span></div>
  </footer>;
}
