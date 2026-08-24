const groups = [
  ["Product selection", "Use skill level, play style, and variant options as a starting point. No product guarantees a result."],
  ["Shipping", "LEANGEL VONIX currently ships within the United States. Standard and expedited options are shown before payment."],
  ["Returns", "The return policy describes a 7-day unused-item return path."],
  ["Warranty", "Warranty language covers manufacturing defects only and does not promise injury prevention or performance."],
  ["Account preview", "Account pages demonstrate sign-in, orders, addresses, password, and warranty surfaces without authentication."],
  ["Checkout", "Stripe collects email, U.S. shipping address, automatic tax, and card information inside the embedded payment frame."],
  ["Privacy choices", "Cookie and privacy choices are local preview controls until connected to a consent platform."]
];

export default function FaqPage() {
  return (
    <main>
      <section className="subpage-hero">
        <div>
          <span className="micro">FAQ</span>
          <h1>Clear answers before the first cart.</h1>
          <p>Service content covers product selection, checkout, shipping, returns, warranty, privacy, and account surfaces.</p>
        </div>
      </section>
      <section className="content-grid content-grid--wide">
        {groups.map(([title, body]) => (
          <article key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
