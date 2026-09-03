import Image from "next/image";
import { formatMerchantAddress, merchant, merchantEmailHref, merchantPhoneHref } from "@/config/merchant";

export default function AboutPage() {
  return <main className="about-page">
    <section className="about-intro">
      <p className="eyebrow">About {merchant.brandName}</p>
      <h1>Make room for making.</h1>
      <p>{merchant.brandName} brings crochet, embroidery, painting, clay craft, and bookbinding projects together in one catalog for adults.</p>
      <p>Shop by category, skill level, or price to find the project you want to make next.</p>
    </section>
    <div className="about-image"><Image src="/images/hero-studio.png" alt="Adult maker working in a calm home studio" fill sizes="(max-width: 800px) 100vw, 50vw" /></div>
    <section className="about-company" aria-labelledby="about-company-heading">
      <p className="eyebrow">Company information</p>
      <h2 id="about-company-heading">{merchant.legalName}</h2>
      <p><strong>Entity type:</strong> {merchant.entityForm}</p>
      <p><strong>Jurisdiction:</strong> {merchant.jurisdiction}</p>
      <p><strong>Entity ID:</strong> {merchant.entityId}</p>
      <p>{formatMerchantAddress()}</p>
      <p>Serving customers in {merchant.serviceCountries.join(" and ")}.</p>
      <a className="company-phone" href={merchantPhoneHref()}>{merchant.phone}</a>
      {merchant.supportEmail && <a className="company-email" href={merchantEmailHref()}>{merchant.supportEmail}</a>}
    </section>
  </main>;
}
