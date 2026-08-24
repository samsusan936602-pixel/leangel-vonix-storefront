import { merchantInfo } from "@/lib/policies";
import { ContactForm } from "@/components/ContactForm";

const topics = [
  "Order and checkout questions",
  "Returns and refund routing",
  "Warranty claim routing",
  "Privacy rights requests",
  "Accessibility feedback"
];

export default function ContactPage() {
  return (
    <main>
      <section className="subpage-hero">
        <div>
          <span className="micro">Contact</span>
          <h1>Contact LEANGEL VONIX.</h1>
          <p>Customer care for orders, returns, warranties, privacy requests, and accessibility feedback.</p>
        </div>
      </section>
      <section className="contact-support-card" aria-labelledby="email-support-heading">
        <div>
          <span className="micro">Email support</span>
          <h2 id="email-support-heading">A direct line to our support team.</h2>
        </div>
        <div>
          <a href="mailto:support@langorace.com">support@langorace.com</a>
          <p>Messages go directly to LEANGEL VONIX Support. We aim to reply within 1–2 business days.</p>
        </div>
      </section>
      <section className="content-grid">
        <article>
          <h2>Business identity</h2>
          <dl className="contact-details">
            <div><dt>Legal name</dt><dd>{merchantInfo.legalName}</dd></div>
            <div><dt>Brand / DBA</dt><dd>{merchantInfo.publicName}</dd></div>
            <div><dt>Entity type</dt><dd>{merchantInfo.formOfEntity}</dd></div>
            <div><dt>Jurisdiction</dt><dd>Colorado ({merchantInfo.jurisdiction})</dd></div>
            <div><dt>Colorado entity ID</dt><dd>{merchantInfo.entityId}</dd></div>
          </dl>
        </article>
        <article>
          <h2>Legal business address <small>(same as DBA)</small></h2>
          <address>{merchantInfo.legalAddress}</address>
          <div className="contact-phone">
            <span>Legal phone number</span>
            <a href="tel:+16546549889">{merchantInfo.legalPhone}</a>
          </div>
        </article>
        <article>
          <h2>Support topics</h2>
          <ul>
            {topics.map((topic) => <li key={topic}>{topic}</li>)}
          </ul>
        </article>
      </section>
      <ContactForm />
    </main>
  );
}
