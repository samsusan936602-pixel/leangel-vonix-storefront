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
    intro: `This policy explains how ${merchant.legalName} collects, uses, shares, and protects personal information in connection with ${merchant.brandName}.`,
    effectiveDate: merchant.policyEffectiveDate,
    sections: [
      { heading: "Information we collect", paragraphs: [
        "The checkout form uses contact information, delivery information, and selected items to prepare an order request for your review.",
        "When you contact Customer Care to complete an order request, we may collect the information needed to confirm the request and respond to your communication.",
      ] },
      { heading: "How we use information", paragraphs: [
        "We use personal information to respond to order requests, arrange payment and delivery after Customer Care accepts a request, provide customer service, manage returns, maintain security, prevent fraud, keep records, and comply with applicable law.",
        "We may use order-request and contact details to communicate about purchases, delivery, returns, policy updates, and customer-care requests.",
      ] },
      { heading: "Sharing", paragraphs: [
        "We share order information only when needed to carry out arrangements Customer Care has confirmed, comply with law, obtain professional advice, or protect rights and security.",
        "We do not sell personal data or use it for targeted advertising.",
      ] },
      { heading: "Shopping continuity and similar technologies", paragraphs: [
        "Similar technologies support cart continuity, remember shopping preferences, and maintain site security. Available controls depend on your device and browser settings.",
      ] },
      { heading: "Retention and security", paragraphs: [
        "We retain personal information for as long as reasonably necessary for orders, customer service, legal obligations, dispute resolution, and business records.",
        "We use reasonable administrative and technical security safeguards designed to protect personal information. No method of transmission or storage is completely secure.",
      ] },
      { heading: "Colorado privacy rights", paragraphs: [
        `Colorado residents may contact ${merchant.legalName} to request access, correction, deletion, or portability, or to exercise other privacy rights available under applicable law. Call ${merchant.phone} or write to ${address}.`,
        "We may request information needed to verify and respond to a privacy request. Rights and exceptions depend on the circumstances and applicable law.",
      ] },
      { heading: "Children and adult-oriented service", paragraphs: [`${merchant.brandName} presents creative projects for adults and is not directed to children under 13. We do not knowingly collect personal information from children under 13.`] },
      { heading: "Policy updates", paragraphs: ["We may update this policy as the site changes. The revised policy will be posted here with an updated effective date."] },
      { heading: "Contact", paragraphs: [`Privacy questions may be directed to ${merchant.legalName} by phone at ${merchant.phone} or by mail at ${address}.`] },
    ],
  },
  terms: {
    title: "Terms of Use",
    intro: `${merchant.legalName} owns and operates the ${merchant.brandName} website. These terms describe its use.`,
    effectiveDate: merchant.policyEffectiveDate,
    sections: [
      { heading: "Shopping and orders", paragraphs: [
        "You may shop the collection, review product information, select available variants, add items to your cart, and prepare an order request through checkout.",
        "You are responsible for providing accurate contact and delivery information and for reviewing the request total before preparation.",
      ] },
      { heading: "Eligibility and audience", paragraphs: ["The site presents creative projects for adults and remains available to a general audience. Use of the site must be lawful, and a parent or guardian should supervise any child who visits it."] },
      { heading: "Order requests, acceptance, and payment", paragraphs: ["Preparing an order request through checkout does not by itself create an accepted order. Contact Customer Care with the request details to confirm availability, payment arrangements, and delivery.", "An order is accepted only when Customer Care provides explicit confirmation. We may decline a request when an item is unavailable, information cannot be verified, payment arrangements cannot be completed, or the order cannot be fulfilled as presented."] },
      { heading: "Catalog information", paragraphs: ["We aim to present catalog descriptions, images, prices, currency, variants, and availability accurately. Information may be corrected or updated before an order request is accepted."] },
      { heading: "Shipping and returns", paragraphs: ["Shipping charges and available methods are shown at checkout. Delivery estimates are not guarantees unless expressly stated. Returns and refunds are governed by the Shipping Policy and Returns and Refunds policy in effect when Customer Care accepts the order."] },
      { heading: "Acceptable use", paragraphs: ["Use the site lawfully and do not interfere with its operation, attempt unauthorized access, or misuse its content. Product names, text, images, and site design may be protected by applicable intellectual-property laws."] },
      { heading: "Third-party services and links", paragraphs: ["The site may use third-party services or link to third-party websites. Those services and websites are controlled by their respective operators, and their terms and privacy practices may differ from ours."] },
      { heading: "Disclaimers and limitations", paragraphs: ["To the extent permitted by law, we disclaim implied warranties about uninterrupted or error-free site operation.", "To the extent permitted by law, our limitation of liability excludes indirect or consequential loss arising from use of the site. These disclaimers and limitations do not remove rights that cannot lawfully be excluded."] },
      { heading: "Governing law and jurisdiction", paragraphs: [`${merchant.legalName}, Entity ID ${merchant.entityId}, is a ${merchant.entityForm.toLowerCase()} organized in ${merchant.jurisdiction}. Subject to applicable consumer protections, Colorado law governs these terms and courts with appropriate jurisdiction in Colorado may hear disputes. Questions may be directed to ${merchant.phone} or ${address}.`] },
      { heading: "Changes to these terms", paragraphs: ["We may change these terms as the site changes. Revised terms will be posted here with an updated effective date."] },
    ],
  },
  shipping: {
    title: "Shipping Policy",
    intro: `${merchant.legalName} ships ${merchant.brandName} orders to customers in the ${country}.`,
    effectiveDate: merchant.policyEffectiveDate,
    sections: [
      { heading: "Service area", paragraphs: ["Shipping under this policy is limited to valid United States delivery addresses. No international shipping is offered."] },
      { heading: "Shipping charges", paragraphs: [
        "Ground shipping is $7.95 when the order subtotal is below $75.00, and Free at or above $75.00.",
        "The complete shipping charge is displayed in the order summary before the order request is prepared.",
      ] },
      { heading: "Delivery timing", paragraphs: ["Delivery dates shown during checkout or order communication are estimates unless expressly guaranteed. Carrier conditions, destination, weather, and order volume may affect delivery timing."] },
      { heading: "Delivery information and changes", paragraphs: ["Customers are responsible for providing accurate delivery information. Call us to request an address change or cancellation before fulfillment; a request may not be possible after fulfillment begins."] },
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
      { heading: "Review and refunds", paragraphs: ["Eligibility is reviewed after the returned item and relevant information are received. Approved refunds are issued to the original payment method. Posting time may vary by financial institution. This policy does not promise a specific carrier, inspection, bank-posting, or refund-completion time."] },
    ],
  },
};

export const faqContent: FAQEntry[] = [
  { question: "Who are these projects for?", answer: `${merchant.brandName} offers creative projects for adults.` },
  { question: "Where do you serve customers?", answer: `Service is limited to the ${country}. International shipping is not offered.` },
  { question: "How can I shop the collection?", answer: "Shop all projects or use the category, skill level, price, and search filters on the shop page." },
  { question: "Can I choose a project variant?", answer: "When verified options are available, the product page shows the variants you can select before adding the project to your cart." },
  { question: "What currency is shown?", answer: "Catalog prices and order-request totals are shown in U.S. dollars. Customer Care confirms payment arrangements when an order request is accepted." },
  { question: "Will my cart be saved?", answer: "Your cart keeps selected projects while you continue shopping. Customer Care confirms price and availability when reviewing your order request." },
  { question: "How long do I have to request a return?", answer: `Contact us within ${returnWindow}. Change-of-mind items must be unused, unopened, and in original condition.` },
  { question: "Who pays return shipping?", answer: `${customerReturnShipping} ${merchantErrorShipping}` },
  { question: "How can I contact you?", answer: `Call ${merchant.phone} or write to ${merchant.legalName}, ${address}.` },
  { question: "How do I report an accessibility problem?", answer: `Call ${merchant.phone} or write to ${address}. Please identify the page or feature and describe the difficulty.` },
];
