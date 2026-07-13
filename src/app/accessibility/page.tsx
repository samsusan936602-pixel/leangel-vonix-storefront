import { formatMerchantAddress, merchant, merchantPhoneHref } from "@/config/merchant";

export default function Accessibility() {
  return <article className="policy-page">
    <p className="eyebrow">ACCESSIBILITY</p>
    <h1>Accessibility statement</h1>
    <p className="policy-intro">We want everyone to have a clear and comfortable experience while browsing our site.</p>
    <section><h2>Using this site</h2><p>The site is designed to support keyboard navigation, visible focus, text enlargement, reduced-motion preferences, descriptive headings, and labeled controls. Accessibility needs and technologies vary, and this statement is not a certification of conformance to a particular standard.</p></section>
    <section><h2>Accessibility feedback</h2><p>If a page or feature is difficult to use, use the phone number or mailing address below. Please identify the page or feature and describe the difficulty so we can review it.</p></section>
    <address className="policy-contact"><strong>{merchant.legalName}</strong><span>{formatMerchantAddress()}</span><a href={merchantPhoneHref()}>{merchant.phone}</a></address>
  </article>;
}
