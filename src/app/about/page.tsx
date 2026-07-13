import Image from "next/image";
import { formatMerchantAddress, merchant, merchantPhoneHref } from "@/config/merchant";

export default function AboutPage() {
  return <main className="about-page">
    <section className="about-intro">
      <p className="eyebrow">About {merchant.brandName}</p>
      <h1>Make room for making.</h1>
      <p>{merchant.brandName} brings crochet, embroidery, painting, clay craft, and bookbinding projects together in one catalog for adults.</p>
      <p>Explore by category, skill level, or price to find a project that fits what you want to make next.</p>
    </section>
    <div className="about-image"><Image src="/images/hero-studio.png" alt="Adult maker working in a calm home studio" fill sizes="(max-width: 800px) 100vw, 50vw" /></div>
    <section className="about-company" aria-labelledby="about-company-heading">
      <p className="eyebrow">Company information</p>
      <h2 id="about-company-heading">{merchant.legalName}</h2>
      <p>{formatMerchantAddress()}</p>
      <p>Serving customers in {merchant.serviceCountries.join(" and ")}.</p>
      <a className="company-phone" href={merchantPhoneHref()}>{merchant.phone}</a>
    </section>
  </main>;
}
