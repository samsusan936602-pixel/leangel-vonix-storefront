import { notFound } from "next/navigation";
import { formatMerchantAddress, merchant, merchantEmailHref, merchantPhoneHref } from "@/config/merchant";
import { policyContent, type PolicyKey } from "@/content/policies";

export function generateStaticParams() {
  return Object.keys(policyContent).map((policy) => ({ policy }));
}

export default async function PolicyPage({ params }: { params: Promise<{ policy: string }> }) {
  const { policy } = await params;
  const content = policyContent[policy as PolicyKey];
  if (!content) notFound();

  return <article className="policy-page">
    <p className="eyebrow">CUSTOMER INFORMATION</p>
    <h1>{content.title}</h1>
    <p className="policy-updated">Effective {content.effectiveDate}</p>
    <p className="policy-intro">{content.intro}</p>
    {content.sections.map(({ heading, paragraphs }) => <section key={heading}>
      <h2>{heading}</h2>
      {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </section>)}
    <address className="policy-contact"><strong>{merchant.legalName}</strong><span>{formatMerchantAddress()}</span><a href={merchantPhoneHref()}>{merchant.phone}</a>{merchant.supportEmail && <a href={merchantEmailHref()}>{merchant.supportEmail}</a>}</address>
  </article>;
}
