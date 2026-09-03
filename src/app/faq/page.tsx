import { formatMerchantAddress, merchant, merchantEmailHref, merchantPhoneHref } from "@/config/merchant";
import { faqContent } from "@/content/policies";

export default function FAQPage() {
  return <div className="standard-page narrow">
    <p className="eyebrow">HELP</p>
    <h1>Frequently asked questions</h1>
    {faqContent.map(({ question, answer }) => <details className="faq" key={question}><summary>{question}</summary><p>{answer}</p></details>)}
    <address className="policy-contact"><strong>{merchant.legalName}</strong><span>{formatMerchantAddress()}</span><a href={merchantPhoneHref()}>{merchant.phone}</a>{merchant.supportEmail && <a href={merchantEmailHref()}>{merchant.supportEmail}</a>}</address>
  </div>;
}
