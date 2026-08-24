import { formatMerchantAddress, merchant, merchantEmailHref, merchantPhoneHref } from "@/config/merchant";

export default function Accessibility() {
  return <article className="policy-page">
    <p className="eyebrow">ACCESSIBILITY</p>
    <h1>Accessibility statement</h1>
    <p className="policy-intro">We want everyone to have a clear and comfortable experience while shopping with us.</p>
    <section><h2>Using this site</h2><p>The site is designed to support keyboard navigation, visible focus, browser zoom and responsive reflow, reduced-motion preferences, descriptive headings, labeled controls, and clear error feedback. Product and editorial images use alternative text practices appropriate to their purpose. Accessibility needs and technologies vary, and this statement does not claim certification to a particular standard.</p></section>
    <section><h2>Accessibility feedback</h2><p>If a page or feature is difficult to use, use the phone number or mailing address below. Please identify the page or feature, your device and browser, and the problem encountered so we can review it.</p></section>
    <address className="policy-contact"><strong>{merchant.legalName}</strong><span>{formatMerchantAddress()}</span><a href={merchantPhoneHref()}>{merchant.phone}</a>{merchant.supportEmail && <a href={merchantEmailHref()}>{merchant.supportEmail}</a>}</address>
  </article>;
}
