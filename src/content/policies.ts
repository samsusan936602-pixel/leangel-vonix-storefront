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
      { heading: "Sharing and retention", paragraphs: ["No external analytics, advertising, account, checkout, or payment services are connected to the current site. Cart selections remain in the browser on your device until you clear them through the site or your browser storage controls."] },
      { heading: "No external checkout processing", paragraphs: [
        "The current checkout does not transmit entered values to a server. It does not create an external order, process a payment, send an email, or begin fulfillment.",
      ] },
      { heading: "Colorado privacy rights", paragraphs: [
        `Where Colorado law applies, Colorado residents may contact ${merchant.legalName} to ask about applicable rights concerning personal data. Because the current site does not provide an online request form, call ${merchant.phone} or write to ${address}. We may need information sufficient to understand and verify a request.`,
        "Rights and exceptions depend on the circumstances and applicable law. This policy does not provide legal advice.",
      ] },
      { heading: "Contact", paragraphs: [`Privacy questions may be directed to ${merchant.legalName} by phone at ${merchant.phone} or by mail at ${address}.`] },
    ],
  },
  terms: {
    title: "Terms of Use",
    intro: `These terms describe use of the ${merchant.brandName} website operated by ${merchant.legalName}.`,
    effectiveDate: merchant.policyEffectiveDate,
    sections: [
      { heading: "Current website experience", paragraphs: [
        "The site lets visitors browse projects, review catalog information, select available variants, and keep selections in a browser-local cart.",
        "The current site does not accept orders, collect payment information, process payments, or create a purchase contract. Adding an item to the cart is not an order or acceptance of an order.",
      ] },
      { heading: "Catalog information", paragraphs: ["We aim to present catalog descriptions, images, prices, currency, variants, and availability accurately. Information may be corrected or updated, and a cart selection does not reserve an item."] },
      { heading: "Acceptable use", paragraphs: ["Use the site lawfully and do not interfere with its operation, attempt unauthorized access, or misuse its content. Product names, text, images, and site design may be protected by applicable intellectual-property laws."] },
      { heading: "Contact and governing location", paragraphs: [`${merchant.legalName} is a ${merchant.entityForm.toLowerCase()} organized in ${merchant.jurisdiction}. Questions may be directed to ${merchant.phone} or ${address}.`] },
    ],
  },
  shipping: {
    title: "Shipping Policy",
    intro: `${merchant.legalName} serves customers in the ${country}. This site currently provides browsing and a browser-local cart, but does not accept orders or payments.`,
    effectiveDate: merchant.policyEffectiveDate,
    sections: [
      { heading: "Service area", paragraphs: [`Shipping under this policy is limited to addresses in the ${country}. No international shipping is offered.`] },
      { heading: "Shipping information", paragraphs: [
        "The on-page checkout calculates and displays a browser-local Ground shipping estimate: 7.95 in the selected cart currency when the cart subtotal is below a 75 threshold in that same currency, and Free at or above that threshold.",
        "This estimate is not a carrier quote, shipment booking, fulfillment commitment, or externally created order. It does not provide a fulfillment schedule or delivery date, and adding a project to the cart does not begin fulfillment or shipping.",
      ] },
      { heading: "Delays and cancellation", paragraphs: ["If an accepted order cannot be shipped within the promised time, we will seek consent to the delay or offer cancellation and a prompt refund where required by applicable law. We do not guarantee carrier or delivery timing."] },
      { heading: "Questions", paragraphs: [`Shipping questions may be directed to ${merchant.legalName} at ${merchant.phone} or ${address}.`] },
    ],
  },
  refund: {
    title: "Returns and Refunds",
    intro: `This policy explains the return rules of ${merchant.legalName} for customers in the ${country}.`,
    effectiveDate: merchant.policyEffectiveDate,
    sections: [
      { heading: "Return window", paragraphs: [`Contact us within ${returnWindow} to request a return. Call ${merchant.phone} or write to ${address} with information identifying the item and the reason for the request.`] },
      { heading: "Change-of-mind returns", paragraphs: [`A change-of-mind item must be unused, unopened, and in original condition. ${customerReturnShipping}`, "Do not send an item until return instructions and the return address have been confirmed."] },
      { heading: "Damaged, defective, or incorrect items", paragraphs: [`Contact us within ${returnWindow} if an item is damaged, defective, or incorrect. Provide enough information to review the issue. ${merchantErrorShipping}`] },
      { heading: "Review and refunds", paragraphs: ["Eligibility is reviewed after the returned item and relevant information are received. If a refund is approved, we will communicate the available refund method. This policy does not promise a specific carrier, inspection, bank-posting, or refund-completion time."] },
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
