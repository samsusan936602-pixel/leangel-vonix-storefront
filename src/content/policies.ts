import { formatMerchantAddress, merchant } from "@/config/merchant";

export type PolicyKey = "privacy" | "terms" | "shipping" | "refund";
export interface PolicySection { heading: string; paragraphs: string[] }
export interface PolicyPageContent { title: string; intro: string; effectiveDate: string; sections: PolicySection[] }
export interface FAQEntry { question: string; answer: string }

const address = formatMerchantAddress();
const country = merchant.serviceCountries.join(", ");
const returnWindow = `${merchant.returnWindowDays} calendar days after delivery`;
const customerReturnShipping = merchant.changeOfMindReturnShipping === "customer"
  ? "The customer is responsible for return shipping for a change-of-mind return."
  : "The merchant is responsible for return shipping for a change-of-mind return.";
const merchantErrorShipping = merchant.merchantErrorReturnShipping === "merchant"
  ? `${merchant.legalName} will cover return shipping for a verified damaged, defective, or incorrect item.`
  : "The customer is responsible for return shipping for a damaged, defective, or incorrect item.";

export const policyContent: Record<PolicyKey, PolicyPageContent> = {
  privacy: {
    title: "Privacy Policy",
    intro: `This policy explains how ${merchant.legalName} handles information in the current ${merchant.brandName} website experience.`,
    effectiveDate: merchant.policyEffectiveDate,
    sections: [
      { heading: "Information used on this site", paragraphs: [
        "You can browse the collection without creating an account. The site stores cart selections in your browser on your device so they can remain available as you move between pages.",
        "The checkout form accepts an email address and delivery address. Entered values are held in browser component state during the current page session.",
        "Submitting the form creates only a local browser-session confirmation. Confirmation metadata is stored in sessionStorage for that browser tab; the entered email and delivery address are not included in that confirmation metadata.",
      ] },
      { heading: "Sharing and retention", paragraphs: ["No external analytics, advertising, account, checkout, or payment services are connected to the current site. There is no targeted advertising, and the current site does not sell personal data. Cart selections remain in the browser on your device until you clear them through the site or your browser storage controls."] },
      { heading: "Browser storage and cookies", paragraphs: [
        "The current site does not use cookies. It uses localStorage for the cart and sessionStorage for minimal confirmation metadata.",
        "Cart data remains until you clear the cart or browser storage. Confirmation metadata remains for that browser tab until the tab session ends, a new cart replaces it, or you delete it through browser storage controls.",
      ] },
      { heading: "Security and safe handling", paragraphs: ["Browser and internet security cannot be guaranteed. Keep your device and browser secure, handle information safely, and do not enter payment-card, banking, or other sensitive information because this local checkout does not request or process it."] },
      { heading: "No external checkout processing", paragraphs: [
        "The current checkout does not transmit entered values to a server. It does not create an external order, process a payment, send an email, or begin fulfillment.",
      ] },
      { heading: "Colorado privacy rights", paragraphs: [
        `Where Colorado law applies, Colorado residents may contact ${merchant.legalName} to ask about applicable rights concerning personal data. Because the current site does not provide an online request form, call ${merchant.phone} or write to ${address}. We may need information sufficient to understand and verify a request.`,
        "Rights and exceptions depend on the circumstances and applicable law. This policy does not provide legal advice.",
      ] },
      { heading: "Children and adult-oriented service", paragraphs: [`${merchant.brandName} presents creative projects for adults and is not directed to children under 13. The current site does not knowingly collect children's personal information through an external service.`] },
      { heading: "Policy updates", paragraphs: ["We may update this policy as the site changes. The revised policy will be posted here with an updated effective date."] },
      { heading: "Contact", paragraphs: [`Privacy questions may be directed to ${merchant.legalName} by phone at ${merchant.phone} or by mail at ${address}.`] },
    ],
  },
  terms: {
    title: "Terms of Use",
    intro: `${merchant.legalName} owns and operates the ${merchant.brandName} website. These terms describe its use.`,
    effectiveDate: merchant.policyEffectiveDate,
    sections: [
      { heading: "Current website experience", paragraphs: [
        "The site lets visitors browse projects, review catalog information, select available variants, and keep selections in a browser-local cart.",
        "The current site does not accept orders, collect payment information, process payments, or create a purchase contract. Adding an item to the cart is not an order or acceptance of an order.",
      ] },
      { heading: "Eligibility and audience", paragraphs: ["The site presents creative projects for adults and remains available to a general audience. Use of the site must be lawful, and a parent or guardian should supervise any child who visits it."] },
      { heading: "Catalog information", paragraphs: ["We aim to present catalog descriptions, images, prices, currency, variants, and availability accurately. Information may be corrected or updated, and a cart selection does not reserve an item."] },
      { heading: "Future order acceptance", paragraphs: ["If external commerce is connected in the future, an actual order would be accepted only at the point stated in the checkout or order communication then in effect; cart placement and local confirmation would still not constitute acceptance."] },
      { heading: "Acceptable use", paragraphs: ["Use the site lawfully and do not interfere with its operation, attempt unauthorized access, or misuse its content. Product names, text, images, and site design may be protected by applicable intellectual-property laws."] },
      { heading: "Third-party content and links", paragraphs: ["The site may identify source-backed product information or link to third-party websites. Third-party content and links are controlled by their respective operators, and their terms and privacy practices may differ from ours."] },
      { heading: "Disclaimers and limitations", paragraphs: ["The site is provided for browsing and local order review. To the extent permitted by law, we disclaim implied warranties about uninterrupted or error-free operation.", "To the extent permitted by law, our limitation of liability excludes indirect or consequential loss arising only from use of this frontend. These disclaimers and limitations do not remove rights that cannot lawfully be excluded."] },
      { heading: "Governing law and jurisdiction", paragraphs: [`${merchant.legalName} is a ${merchant.entityForm.toLowerCase()} organized in ${merchant.jurisdiction}. Subject to applicable consumer protections and counsel review, Colorado law governs these terms and courts with appropriate jurisdiction in Colorado may hear disputes. Questions may be directed to ${merchant.phone} or ${address}.`] },
      { heading: "Changes to these terms", paragraphs: ["We may change these terms as the site changes. Revised terms will be posted here with an updated effective date."] },
    ],
  },
  shipping: {
    title: "Shipping Policy",
    intro: `${merchant.legalName} serves customers in the ${country}. This site currently provides browsing and a browser-local cart, but does not accept orders or payments.`,
    effectiveDate: merchant.policyEffectiveDate,
    sections: [
      { heading: "Service area", paragraphs: ["Shipping under this policy is limited to valid United States delivery addresses. No international shipping is offered."] },
      { heading: "Shipping information", paragraphs: [
        "The on-page checkout calculates and displays a browser-local Ground shipping estimate: 7.95 in the selected cart currency when the cart subtotal is below a 75 threshold in that same currency, and Free at or above that threshold.",
        "This estimate is not a carrier quote, shipment booking, fulfillment commitment, or externally created order. It does not provide a fulfillment schedule or delivery date, and adding a project to the cart does not begin fulfillment or shipping. Any delivery dates presented for a future accepted order are estimates unless expressly guaranteed.",
      ] },
      { heading: "Delivery information and changes", paragraphs: ["Customers are responsible for providing accurate delivery information. For any future accepted order, call us to request an address change or cancellation before fulfillment; a request may not be possible after fulfillment begins."] },
      { heading: "Delivery issues", paragraphs: [`Call ${merchant.phone} about carrier delays, lost packages, visibly damaged packages, or incorrect deliveries. Keep relevant order and shipment details available so the issue can be reviewed.`] },
      { heading: "Delays and cancellation", paragraphs: ["If an accepted order cannot be shipped within the promised time, we will seek consent to the delay or offer cancellation and a prompt refund where required. We will follow all applicable delay, cancellation, and refund obligations. We do not guarantee carrier or delivery timing."] },
      { heading: "Questions", paragraphs: [`Shipping questions may be directed to ${merchant.legalName} at ${merchant.phone} or ${address}.`] },
    ],
  },
  refund: {
    title: "Returns and Refunds",
    intro: `This policy explains the return rules of ${merchant.legalName} for customers in the ${country}.`,
    effectiveDate: merchant.policyEffectiveDate,
    sections: [
      { heading: "Return window", paragraphs: [`Call ${merchant.phone} within ${returnWindow} to request return authorization. Have relevant order and shipment information available, including the item and reason for the request.`] },
      { heading: "Change-of-mind returns", paragraphs: [`A change-of-mind item must be unused, unopened, and in original condition. ${customerReturnShipping}`, "Do not send an item until return instructions and the return address have been confirmed."] },
      { heading: "Items that may be rejected", paragraphs: ["Items returned without authorization, after the window, opened, used, altered, damaged after delivery, or missing original contents may be rejected."] },
      { heading: "Damaged, defective, or incorrect items", paragraphs: [`Call us within ${returnWindow} if an item is damaged, defective, or incorrect. Keep order and shipment information; photographs may be requested to review the issue. ${merchantErrorShipping}`] },
      { heading: "Shipping charges", paragraphs: ["For a change-of-mind return, original shipping charges are not refunded unless applicable law requires otherwise. For a verified damaged, defective, or incorrect item, applicable original shipping charges and return shipping are handled at our cost."] },
      { heading: "Review and refunds", paragraphs: ["Eligibility is reviewed after the returned item and relevant information are received. If a real payment exists and a refund is approved, the refund is made to the original payment method. Without a real payment, there is no payment method to refund. This policy does not promise a specific carrier, inspection, bank-posting, or refund-completion time."] },
    ],
  },
};

export const faqContent: FAQEntry[] = [
  { question: "Who are these projects for?", answer: `${merchant.brandName} offers creative projects for adults.` },
  { question: "Where do you serve customers?", answer: `Service is limited to the ${country}. International shipping is not offered.` },
  { question: "How can I explore the collection?", answer: "Browse all projects or use the category, skill level, price, currency, and search filters on the shop page." },
  { question: "Can I choose a project variant?", answer: "When verified options are available, the product page shows the variants you can select before adding the project to your cart." },
  { question: "What currency is shown?", answer: "Catalog prices are shown in the currency selected in the shop controls. The current site does not accept or process payments." },
  { question: "Will my cart be saved?", answer: "Cart selections are stored in your browser on this device. Clearing the cart or browser storage removes them, and they may not appear on another device or browser." },
  { question: "How long do I have to request a return?", answer: `Contact us within ${returnWindow}. Change-of-mind items must be unused, unopened, and in original condition.` },
  { question: "Who pays return shipping?", answer: `${customerReturnShipping} ${merchantErrorShipping}` },
  { question: "How can I contact you?", answer: `Call ${merchant.phone} or write to ${merchant.legalName}, ${address}.` },
  { question: "How do I report an accessibility problem?", answer: `Call ${merchant.phone} or write to ${address}. Please identify the page or feature and describe the difficulty.` },
];
