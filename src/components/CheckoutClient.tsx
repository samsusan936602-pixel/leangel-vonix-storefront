"use client";

import Link from "next/link";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { estimateCheckout, shippingPreviewMethods } from "@/lib/commerce-contracts";
import { formatPrice, products } from "@/lib/catalog";
import { useStorefront } from "./StorefrontProvider";
import { TrustBadges } from "./TrustBadges";
import { useCallback, useMemo, useState } from "react";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

export function CheckoutClient() {
  const { lines, clearCart } = useStorefront();
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const estimate = estimateCheckout(lines, products);
  const standardShipping = estimate.subtotal >= 150 || estimate.subtotal === 0 ? 0 : shippingPreviewMethods.standard.amount;
  const cartPayload = useMemo(
    () => lines.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })),
    [lines]
  );

  const fetchClientSecret = useCallback(async () => {
    setCheckoutError(null);
    const response = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ lines: cartPayload })
    });
    const rawResponse = await response.text();
    let data: { clientSecret?: string; message?: string } = {};
    try {
      data = JSON.parse(rawResponse) as { clientSecret?: string; message?: string };
    } catch {
      // Cloudflare can return an HTML error page for an origin 502.
    }
    if (!response.ok || !data.clientSecret) {
      const message = data.message ?? "Checkout is temporarily unavailable. Please try again or contact support@langorace.com.";
      setCheckoutError(message);
      throw new Error(message);
    }
    return data.clientSecret;
  }, [cartPayload]);

  return (
    <main>
      <section className="subpage-hero checkout-hero">
        <div>
          <span className="micro">Secure checkout</span>
          <h1>Checkout</h1>
          <p>
            Pay in USD with Stripe. Email, United States shipping address, tax calculation, and card details are collected inside the secure payment frame.
          </p>
        </div>
      </section>

      <section className="checkout-layout">
        <div className="checkout-form">
          {lines.length === 0 ? (
            <div className="form-block checkout-empty">
              <h2>Your cart is empty</h2>
              <p>Add a product before opening checkout.</p>
              <Link className="button button--lime" href="/">
                Continue shopping
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          ) : stripePromise ? (
            <div className="form-block stripe-checkout-frame">
              <div className="secure-payment-heading">
                <LockKeyhole size={20} aria-hidden="true" />
                <div>
                  <h2>Secure payment</h2>
                  <p>Stripe collects the customer email, U.S. shipping address, automatic tax, and payment details.</p>
                </div>
              </div>
              {checkoutError ? <p className="checkout-error" role="alert">{checkoutError}</p> : null}
              <EmbeddedCheckoutProvider stripe={stripePromise} options={{ fetchClientSecret }}>
                <EmbeddedCheckout />
              </EmbeddedCheckoutProvider>
            </div>
          ) : (
            <div className="form-block checkout-empty">
              <h2>Checkout is unavailable</h2>
              <p>Stripe is not configured yet. Contact support@langorace.com for help.</p>
            </div>
          )}
        </div>

        <aside className="order-summary">
          <h2>Order summary</h2>
          {lines.length === 0 ? (
            <p>Your cart is empty</p>
          ) : (
            lines.map((line) => {
              const product = products.find((item) => item.id === line.productId);
              const variant = product?.variants.find((item) => item.id === line.variantId);
              if (!product || !variant) return null;
              return (
                <div className="summary-line" key={line.lineId}>
                  <span>
                    {product.name}
                    <small>{variant.label} x {line.quantity}</small>
                  </span>
                  <strong>{formatPrice(variant.price * line.quantity)}</strong>
                </div>
              );
            })
          )}
          <div className="summary-totals">
            <div>
              <span>Subtotal</span>
              <strong>{formatPrice(estimate.subtotal)}</strong>
            </div>
            <div>
              <span>Standard shipping</span>
              <strong>{standardShipping === 0 ? "Free" : formatPrice(standardShipping)}</strong>
            </div>
            <div>
              <span>Expedited option</span>
              <strong>{formatPrice(shippingPreviewMethods.expedited.amount)}</strong>
            </div>
            <div>
              <span>Tax</span>
              <strong>Calculated by Stripe</strong>
            </div>
          </div>
          <p>Final tax and selected shipping are shown inside Stripe before payment. Orders ship within the United States only.</p>
          <TrustBadges compact />
          {lines.length > 0 ? (
            <button className="button button--ghost" type="button" onClick={clearCart}>
              Clear cart
            </button>
          ) : null}
          <Link className="button button--ghost" href="/policies/shipping">
            Read shipping policy
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </aside>
      </section>
    </main>
  );
}
