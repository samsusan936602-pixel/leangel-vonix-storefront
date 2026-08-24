import type { Metadata } from "next";
import "@fontsource/sora/600.css";
import "@fontsource/sora/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import { StorefrontProvider } from "@/components/StorefrontProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { CartDrawer } from "@/components/CartDrawer";
import { CookieBanner } from "@/components/CookieBanner";
import { policies } from "@/lib/policies";

const footerPolicyGroups = [
  { title: "Orders", slugs: ["shipping", "returns-refunds", "warranty"] },
  { title: "Privacy", slugs: ["privacy", "do-not-sell-share", "cookie-preferences"] },
  { title: "Legal", slugs: ["terms", "accessibility", "legal-notice"] }
];

const footerShopperGroups = [
  {
    title: "Store",
    links: [
      { href: "/about", label: "About" },
      { href: "/faq", label: "FAQ" },
      { href: "/size-guide", label: "Size guide" },
      { href: "/contact", label: "Contact" }
    ]
  },
  {
    title: "Account",
    links: [
      { href: "/wishlist", label: "Wishlist" },
      { href: "/order-status", label: "Order status" },
      { href: "/account/orders", label: "Orders" },
      { href: "/account/addresses", label: "Addresses" },
      { href: "/account/warranty", label: "Warranty" },
      { href: "/account/password", label: "Password help" }
    ]
  }
];

const paymentMethods = [
  { label: "Visa", icon: "/icons/payments/visa.svg", slug: "visa" },
  { label: "Mastercard", icon: "/icons/payments/mastercard.svg", slug: "mastercard" },
  { label: "American Express", icon: "/icons/payments/americanexpress.svg", slug: "americanexpress" },
  { label: "PayPal", icon: "/icons/payments/paypal.svg", slug: "paypal" },
  { label: "Apple Pay", icon: "/icons/payments/applepay.svg", slug: "applepay" }
];

export const metadata: Metadata = {
  title: "LEANGEL VONIX | Premium Pickleball Gear",
  description: "A backend-ready static storefront for premium pickleball paddles, kits, bags, balls, and court essentials.",
  metadataBase: new URL("https://langorace.com"),
  openGraph: {
    title: "LEANGEL VONIX",
    description: "Premium pickleball gear for fast hands and clean court style.",
    images: ["/images/generated/hero-paddle-court-leangel-vonix.png"]
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <StorefrontProvider>
          <SiteHeader />
          {children}
          <footer className="site-footer">
            <div className="site-footer__brand">
              <LinkLogo />
              <p>Premium pickleball gear storefront with clear shipping, returns, warranty, privacy, and support policies.</p>
              <a className="footer-support-email" href="mailto:support@langorace.com">
                support@langorace.com
              </a>
              <a className="site-footer__primary-link" href="/policies">
                View all policies
              </a>
            </div>
            <div className="site-footer__links">
              <nav className="footer-policy-grid" aria-label="Footer policy links">
                {footerPolicyGroups.map((group) => (
                  <div className="footer-link-group" key={group.title}>
                    <h2>{group.title}</h2>
                    {group.slugs.map((slug) => {
                      const policy = policies.find((item) => item.slug === slug);
                      return policy ? (
                        <a href={`/policies/${policy.slug}`} key={policy.slug}>
                          {policy.title}
                        </a>
                      ) : null;
                    })}
                  </div>
                ))}
              </nav>
              <nav className="footer-shopper-grid" aria-label="Footer shopper links">
                {footerShopperGroups.map((group) => (
                  <div className="footer-link-group footer-link-group--compact" key={group.title}>
                    <h2>{group.title}</h2>
                    {group.links.map((link) => (
                      <a href={link.href} key={link.href}>
                        {link.label}
                      </a>
                    ))}
                  </div>
                ))}
              </nav>
            </div>
            <div className="site-footer__bottom">
              <section className="footer-payment-methods" aria-labelledby="footer-payment-heading">
                <h2 id="footer-payment-heading">Payment methods</h2>
                <div>
                  {paymentMethods.map((method) => (
                    <span className="footer-payment-pill" key={method.label} aria-label={method.label}>
                      <img
                        className={`footer-payment-logo footer-payment-logo--${method.slug}`}
                        src={method.icon}
                        alt=""
                        aria-hidden="true"
                      />
                    </span>
                  ))}
                </div>
              </section>
              <p className="site-footer__copyright">© 2026 LEANGEL VONIX INC. All rights reserved.</p>
            </div>
          </footer>
          <CartDrawer />
          <CookieBanner />
        </StorefrontProvider>
      </body>
    </html>
  );
}

function LinkLogo() {
  return (
    <a href="/" className="brand-mark brand-mark--footer">
      <span>L</span>
      <strong>LEANGEL VONIX</strong>
    </a>
  );
}
