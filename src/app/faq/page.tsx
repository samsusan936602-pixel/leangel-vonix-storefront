import { merchant } from "@/config/merchant";

const faqs = [
  ["Who are these projects for?", `${merchant.brandName} is a collection of creative projects for adults.`],
  ["How can I explore the collection?", "Browse all projects or use the category, skill level, price, currency, and search filters on the shop page."],
  ["Can I keep track of a project?", "Add a project to your cart to keep it available while you continue browsing on this device."],
  ["Where can I find project details?", "Each project page presents the currently available description, images, and catalog details."],
] as const;

export default function FAQPage() {
  return <div className="standard-page narrow"><p className="eyebrow">HELP</p><h1>Frequently asked questions</h1>{faqs.map(([question, answer]) => <details className="faq" key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>;
}
