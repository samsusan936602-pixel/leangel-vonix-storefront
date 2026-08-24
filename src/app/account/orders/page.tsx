export default function AccountOrdersPage() {
  return (
    <main>
      <section className="subpage-hero">
        <div>
          <span className="micro">Account orders</span>
          <h1>Order history preview.</h1>
          <p>No real account is loaded and no order data is fetched. Live orders require authentication and a commerce backend.</p>
        </div>
      </section>
      <section className="content-grid">
        <article><h2>Order lookup</h2><p>Order history will be connected after customer accounts are enabled.</p></article>
        <article><h2>Need help?</h2><p>Contact support@langorace.com with the Stripe receipt or order email.</p></article>
      </section>
    </main>
  );
}
