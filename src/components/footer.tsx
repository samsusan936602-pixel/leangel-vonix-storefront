import Link from "next/link";
import { formatMerchantAddress, merchant, merchantPhoneHref } from "@/config/merchant";

const shopLinks = [
  ["All Kits", "/shop"],
  ["Crochet", "/shop/crochet"],
  ["Embroidery", "/shop/embroidery"],
  ["Painting", "/shop/painting"],
  ["Clay Craft", "/shop/clay"],
  ["Bookbinding", "/shop/bookbinding"],
] as const;

const careLinks = [
  ["FAQ", "/faq"],
  ["Shipping Policy", "/policies/shipping"],
  ["Returns and Refunds", "/policies/refund"],
  ["Accessibility", "/accessibility"],
] as const;

const legalLinks = [
  ["Privacy Policy", "/policies/privacy"],
  ["Terms of Use", "/policies/terms"],
] as const;

const companyLinks = [
  [`About ${merchant.brandName}`, "/about"],
  ["Contact Us", "/contact"],
] as const;

function FooterLinks({ links }: { links: ReadonlyArray<readonly [string, string]> }) {
  return links.map(([label, href]) => <Link href={href} key={href}>{label}</Link>);
}

export function Footer() {
  return <footer>
    <div className="footer-main">
      <div className="footer-brand">
        <h2>{merchant.brandName}</h2>
        <span>{merchant.legalName}</span>
        <p>Creative projects across crochet, embroidery, painting, clay craft, and bookbinding.</p>
      </div>
      <nav className="footer-group" aria-labelledby="footer-shop"><h3 id="footer-shop">Shop</h3><FooterLinks links={shopLinks} /></nav>
      <nav className="footer-group" aria-labelledby="footer-care"><h3 id="footer-care">Customer Care</h3><FooterLinks links={careLinks} /></nav>
      <nav className="footer-group" aria-labelledby="footer-legal"><h3 id="footer-legal">Legal</h3><FooterLinks links={legalLinks} /></nav>
      <nav className="footer-group" aria-labelledby="footer-company"><h3 id="footer-company">Company</h3><FooterLinks links={companyLinks} /></nav>
      <address className="footer-group footer-contact" aria-label="Contact information">
        <span className="footer-group-label">Contact information</span>
        <span>{merchant.legalName}</span>
        <span>{formatMerchantAddress()}</span>
        <a className="footer-phone" href={merchantPhoneHref()}>{merchant.phone}</a>
      </address>
    </div>
    <div className="footer-bottom"><span>{"\u00A9"} 2026 {merchant.brandName}</span><span>Creative projects for adults</span></div>
  </footer>;
}
