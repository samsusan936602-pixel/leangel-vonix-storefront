import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { policies } from "@/lib/policies";

export default function PoliciesIndexPage() {
  return (
    <main>
      <section className="subpage-hero">
        <div>
          <span className="micro">Policy center</span>
          <h1>Strict storefront policies for every order.</h1>
          <p>Shipping, returns, warranty, privacy, accessibility, and preference controls are available for every customer.</p>
        </div>
      </section>
      <section className="policy-grid">
        {policies.map((policy) => (
          <Link href={`/policies/${policy.slug}`} key={policy.slug}>
            <h2>{policy.title}</h2>
            <p>{policy.summary}</p>
            <small>Updated {policy.lastUpdated}</small>
            <span>
              Read policy
              <ArrowRight size={16} aria-hidden="true" />
            </span>
          </Link>
        ))}
      </section>
    </main>
  );
}
