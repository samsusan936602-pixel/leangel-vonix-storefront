export function ReviewPreview({ productName }: { productName: string }) {
  const reviews = [
    "Fast hands at the kitchen feel easier to time with this setup.",
    "The grip and balance notes helped me choose a better starting variant.",
    "Clean court styling without hiding the practical specs."
  ];

  return (
    <section className="review-preview" aria-label="Product review preview">
      <div>
        <span className="micro">Review preview</span>
        <h2>4.7 average rating preview</h2>
        <p>Static product-review preview for {productName}. No verified-purchase claim is made in this demo.</p>
      </div>
      <div className="review-preview__list">
        {reviews.map((review) => (
          <article key={review}>
            <strong>Player note</strong>
            <p>{review}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
