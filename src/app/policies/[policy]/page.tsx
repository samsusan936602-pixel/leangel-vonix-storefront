import { notFound } from "next/navigation";
import { merchant } from "@/config/merchant";

const policies = {
  privacy: {
    title: "Privacy Information",
    intro: "Information about the current onsite browsing experience.",
    sections: [
      ["Browsing", "The project collection can be viewed without creating an account."],
      ["Cart", "Cart selections are kept in this browser so they remain available while you browse."],
      ["Forms", "This site does not provide account, newsletter, or privacy-request forms."],
    ],
  },
  terms: {
    title: "Site Information",
    intro: `General information about using ${merchant.brandName}.`,
    sections: [
      ["Using the site", "Browse project pages, use collection filters, and keep selected projects in your cart."],
      ["Catalog details", "Project pages present the descriptions, images, and catalog details currently available on the site."],
      ["Availability", "A project can be added to the cart only when its catalog entry is marked as purchasable."],
    ],
  },
  shipping: {
    title: "Shipping Information",
    intro: "Shipping arrangements are not provided through the current onsite experience.",
    sections: [
      ["Project discovery", "Browse the collection and open a project page to review its available catalog details."],
      ["Cart", "Use the cart to keep track of projects while browsing."],
    ],
  },
  refund: {
    title: "Returns Information",
    intro: "A returns workflow is not provided through the current onsite experience.",
    sections: [
      ["Project details", "Review the information presented on each project page before adding it to the cart."],
      ["Browsing", "Return to the collection at any time to compare other projects."],
    ],
  },
} as const;

export function generateStaticParams() {
  return Object.keys(policies).map((policy) => ({ policy }));
}

export default async function PolicyPage({ params }: { params: Promise<{ policy: string }> }) {
  const { policy } = await params;
  const content = policies[policy as keyof typeof policies];
  if (!content) notFound();
  return <article className="policy-page"><p className="eyebrow">SITE INFORMATION</p><h1>{content.title}</h1><p className="policy-intro">{content.intro}</p>{content.sections.map(([heading, body]) => <section key={heading}><h2>{heading}</h2><p>{body}</p></section>)}</article>;
}
