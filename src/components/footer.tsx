import Link from "next/link";
import { formatMerchantAddress, merchant, merchantEmailHref, merchantPhoneHref } from "@/config/merchant";
import { PaymentMarks } from "@/components/payment-marks";

const shopLinks = [
  ["All Products", "/shop"],
  ["Crochet", "/shop/crochet"],
  ["Embroidery", "/shop/embroidery"],
  ["Painting", "/shop/painting"],
  ["Clay Craft", "/shop/clay"],
  ["Bookbinding", "/shop/bookbinding"],
] as const;

const careLinks = [
  ["Contact", "/contact"],
  ["Frequently Asked Questions", "/faq"],
  ["Shipping Policy", "/policies/shipping"],
  ["Returns and Refunds", "/policies/refund"],
  ["Accessibility Statement", "/accessibility"],
] as const;

const legalLinks = [
  ["Privacy Policy", "/policies/privacy"],
  ["Privacy Choices", "/privacy-choices"],
  ["Terms of Use", "/policies/terms"],
] as const;

const companyLinks = [
  [`About ${merchant.brandName}`, "/about"],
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
      <nav className="footer-group footer-contact" aria-labelledby="footer-company"><h3 id="footer-company">Company</h3><FooterLinks links={companyLinks} />
        <span>{merchant.legalName}</span>
        <span>Entity ID {merchant.entityId}</span>
        <span>{formatMerchantAddress()}</span>
        <a className="footer-phone" href={merchantPhoneHref()}>{merchant.phone}</a>
        {merchant.supportEmail && <a className="footer-email" href={merchantEmailHref()}>{merchant.supportEmail}</a>}
        <span>Serving the United States.</span>
      </nav>
    </div>
    <div className="footer-bottom">
      <span>{"\u00A9"} 2026 {merchant.legalName}. All rights reserved.</span>
      <PaymentMarks />
      <span className="footer-audience">Creative projects for adults</span>
    </div>
  </footer>;
}
