export default function AccountAddressesPage() {
  return (
    <main>
      <section className="subpage-hero">
        <div>
          <span className="micro">Saved addresses</span>
          <h1>Address book preview.</h1>
          <p>No address validation is performed and no customer address is stored in this static build.</p>
        </div>
      </section>
      <section className="content-grid">
        <article><h2>Home court</h2><p>Preview shipping profile. Live launch must validate address fields through the checkout backend.</p></article>
        <article><h2>Club pickup note</h2><p>Optional delivery instructions preview only. No carrier receives this data.</p></article>
      </section>
    </main>
  );
}
