import { formatMerchantAddress, merchant, merchantPhoneHref } from "@/config/merchant";

const phoneTopics = ["Product and catalog questions", "Order questions", "Returns and refunds questions"];

export default function ContactPage() {
  return <main className="standard-page narrow company-page">
    <p className="eyebrow">Contact {merchant.brandName}</p>
    <h1>How can we help?</h1>
    <p>Call us about products, orders, or returns and refunds.</p>
    <a className="company-phone" href={merchantPhoneHref()}>{merchant.phone}</a>
    <section className="contact-topics" aria-labelledby="contact-topics-heading">
      <h2 id="contact-topics-heading">Topics for your call</h2>
      <ul>{phoneTopics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
    </section>
    <section className="merchant-details" aria-labelledby="contact-company-heading">
      <h2 id="contact-company-heading">Company details</h2>
      <p><strong>{merchant.legalName}</strong><br /><span data-merchant-address>{formatMerchantAddress()}</span></p>
      <p>Serving customers in {merchant.serviceCountries.join(" and ")}.</p>
    </section>
  </main>;
}
