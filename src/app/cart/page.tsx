import Link from "next/link";
import { ShoppingBag } from "lucide-react";

export default function CartPage() {
  return (
    <main>
      <section className="subpage-hero checkout-hero">
        <div>
          <span className="micro">Cart page</span>
          <h1>Use the cart drawer for live preview.</h1>
          <p>
            The cart state is available from the bag button in the header. This route is reserved for a backend-connected cart page.
          </p>
          <Link className="button button--lime" href="/categories/paddles">
            <ShoppingBag size={18} aria-hidden="true" />
            Shop gear
          </Link>
        </div>
      </section>
    </main>
  );
}
