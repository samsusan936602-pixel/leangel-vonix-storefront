const guides = [
  ["Grip size guide", ["Smaller grips can feel easier to shape.", "Larger grips can feel calmer for players who like a fuller handle."]],
  ["Paddle weight class guide", ["Lightweight feel favors hand speed.", "Heavier feel may feel steadier, but no performance result is guaranteed."]],
  ["Apparel size chart", ["XS-XXL preview sizing should be checked against final supplier or owned product measurements before launch.", "Use garment measurements, not vague fit claims."]],
  ["Bag capacity guide", ["Small bags fit one paddle and essentials.", "Tour bags are better for multiple paddles, balls, towel, and shoes."]],
  ["Ball pack/count guide", ["3 packs support casual play.", "12+ packs support group sessions and repeated drills."]]
];

export default function SizeGuidePage() {
  return (
    <main>
      <section className="subpage-hero">
        <div>
          <span className="micro">Size and fit guide</span>
          <h1>Choose the feel, fit, and capacity before checkout.</h1>
          <p>Guidance is educational preview copy, not medical, professional, or tournament eligibility advice.</p>
        </div>
      </section>
      <section className="content-grid content-grid--wide">
        {guides.map(([title, items]) => (
          <article key={title as string}>
            <h2>{title}</h2>
            <ul>
              {(items as string[]).map((item) => <li key={item}>{item}</li>)}
            </ul>
          </article>
        ))}
      </section>
    </main>
  );
}
