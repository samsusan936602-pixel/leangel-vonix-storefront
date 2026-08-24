import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PolicyActionClient } from "@/components/PolicyActionClient";
import { getPolicyBySlug, policies } from "@/lib/policies";

export function generateStaticParams() {
  return policies.map((policy) => ({ slug: policy.slug }));
}

export default async function PolicyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const policy = getPolicyBySlug(slug);
  if (!policy) notFound();

  return (
    <main>
      <article className="policy-page">
        <Link className="back-link" href="/policies">
          <ArrowLeft size={16} aria-hidden="true" />
          Policy center
        </Link>
        <header>
          <span className="micro">LEANGEL VONIX policy</span>
          <h1 className={policy.title.length > 18 ? "policy-title--long" : undefined}>{policy.title}</h1>
          <p>{policy.summary}</p>
          <dl className="policy-meta">
            <div>
              <dt>Effective</dt>
              <dd>{policy.effectiveDate}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd>{policy.lastUpdated}</dd>
            </div>
          </dl>
        </header>
        {policy.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
        {policy.actionLabel ? <p className="policy-action-label">{policy.actionLabel}</p> : null}
        <PolicyActionClient slug={policy.slug} />
      </article>
    </main>
  );
}
