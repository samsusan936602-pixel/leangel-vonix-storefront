import { formatMerchantAddress, merchant, merchantEmailHref, merchantPhoneHref } from "@/config/merchant";
import { CustomerCareForm } from "@/components/customer-care-form";

const phoneTopics = [
  "Product questions",
  "Order questions",
  "Return requests",
  "Damaged, defective, or incorrect items",
  "Privacy requests",
  "Accessibility feedback",
];

export default function ContactPage() {
  return <main className="standard-page narrow company-page">
    <p className="eyebrow">Contact {merchant.brandName}</p>
    <h1>How can we help?</h1>
    <p>Call us for customer care. Please have relevant order or product details available when calling.</p>
    <a className="company-phone" href={merchantPhoneHref()}>{merchant.phone}</a>
    {merchant.supportEmail && <a className="company-email" href={merchantEmailHref()}>{merchant.supportEmail}</a>}
    <CustomerCareForm />
    <section className="contact-topics" aria-labelledby="contact-topics-heading">
      <h2 id="contact-topics-heading">Topics for your call</h2>
      <ul>{phoneTopics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
    </section>
    <section className="merchant-details" aria-labelledby="contact-company-heading">
      <h2 id="contact-company-heading">Company details</h2>
      <p><strong>{merchant.legalName}</strong><br />{formatMerchantAddress()}</p>
      <p><strong>Entity type:</strong> {merchant.entityForm}</p>
      <p><strong>Jurisdiction:</strong> {merchant.jurisdiction}</p>
      <p><strong>Entity ID:</strong> {merchant.entityId}</p>
      <p>Serving customers in {merchant.serviceCountries.join(" and ")}.</p>
    </section>
  </main>;
}
