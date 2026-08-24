import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <main>
      <section className="subpage-hero">
        <div>
          <span className="micro">About LEANGEL VONIX</span>
          <h1>Court energy, carbon-tech focus, clean gear systems.</h1>
          <p>
            LEANGEL VONIX is the customer-facing brand of LEANGEL VONIX INC, a Colorado corporation building a premium pickleball storefront around fast hands, controlled resets, and clean gear systems.
          </p>
        </div>
      </section>
      <section className="content-grid">
        {[
          ["Product focus", "Paddles, balls, bags, training kits, court essentials, and apparel are organized around real shopper choices."],
          ["Preview boundary", "This static build demonstrates independent-store flows without real checkout, accounts, order lookup, or fulfillment."],
          ["Launch safety", "Temporary display assets must be replaced with owned, authorized, or generated long-term assets before live commerce."]
        ].map(([title, body]) => (
          <article key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </section>
      <section className="next-action">
        <span>Start with the paddle wall.</span>
        <Link href="/categories/paddles">Shop paddles <ArrowRight size={16} aria-hidden="true" /></Link>
      </section>
    </main>
  );
}
