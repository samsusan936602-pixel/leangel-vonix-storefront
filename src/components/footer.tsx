import Link from "next/link";

export function Footer() {
  return <footer>
    <div className="footer-main"><div className="footer-brand"><h2>Quiet Nature</h2><span>STUDIO</span><p>Creative kits for screen-free hobbies and a more intentional way of life.</p></div>
    <div><h3>SHOP</h3><Link href="/shop">All Kits</Link><Link href="/shop">New Arrivals</Link><Link href="/shop">Best Sellers</Link></div>
    <div><h3>HELP</h3><Link href="/faq">FAQ</Link><Link href="/policies/shipping">Shipping & Returns</Link><Link href="/contact">Contact Us</Link><Link href="/accessibility">Accessibility</Link></div>
    <div><h3>LEGAL</h3><Link href="/policies/privacy">Privacy Policy</Link><Link href="/policies/terms">Terms of Use</Link><Link href="/privacy-choices">Your Privacy Choices</Link><Link href="/policies/refund">Refund Policy</Link></div>
    <div className="newsletter"><h3>STAY IN THE KNOW</h3><p>New kits, gentle inspiration, and studio notes.</p><form><label className="sr-only" htmlFor="newsletter">Email address</label><input id="newsletter" type="email" placeholder="Enter your email"/><button type="submit">Join</button></form><small>Demo only. No email is submitted.</small></div></div>
    <div className="footer-bottom"><span>© 2026 Quiet Nature Studio — project name</span><span>Designed for adults · Demo storefront</span></div>
  </footer>;
}
