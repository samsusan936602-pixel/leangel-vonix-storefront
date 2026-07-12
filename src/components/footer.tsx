import Link from "next/link";

export function Footer() {
  return <footer>
    <div className="footer-main"><div className="footer-brand"><h2>Quiet Nature</h2><span>STUDIO</span><p>Creative kits for screen-free hobbies and a more intentional way of life.</p></div>
    <div><h3>SHOP</h3><Link href="/shop">All Kits</Link></div>
    <div><h3>HELP</h3><Link href="/faq">FAQ</Link><Link href="/contact">Contact Us</Link><Link href="/accessibility">Accessibility</Link></div>
    <div><h3>LEGAL</h3><Link href="/policies/privacy">Privacy Policy</Link><Link href="/policies/terms">Terms of Use</Link></div></div>
    <div className="footer-bottom"><span>© 2026 Quiet Nature Studio</span><span>Creative projects for adults</span></div>
  </footer>;
}
