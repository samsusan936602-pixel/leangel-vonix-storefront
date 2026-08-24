"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createCheckoutQuote } from "@/lib/checkout";
import { useCartStore } from "@/store/cart-store";
import { merchant } from "@/config/merchant";

const CONFIRMATION_STORAGE_KEY = "leangel-vonix-checkout-confirmation";
const LEGACY_CONFIRMATION_STORAGE_KEY = "qns-checkout-confirmation";

function removeSessionValue(key: string): void {
  try {
    if (typeof globalThis !== "undefined") globalThis.sessionStorage?.removeItem(key);
  } catch {
    // Cleanup is best-effort in privacy-restricted browser contexts.
  }
}

function formatMoney(amount: number, currencyCode: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: currencyCode }).format(amount);
}

type StripeEmbeddedCheckout = {
  mount(selector: string): void;
  destroy?: () => void;
};

type StripeBrowserClient = {
  createEmbeddedCheckoutPage(options: { fetchClientSecret: () => Promise<string> }): Promise<StripeEmbeddedCheckout>;
};

declare global {
  interface Window {
    Stripe?: (publishableKey: string) => StripeBrowserClient;
  }
}

function loadStripeScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("Stripe checkout requires a browser."));
  if (window.Stripe) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[src="https://js.stripe.com/dahlia/stripe.js"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Stripe.js failed to load.")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://js.stripe.com/dahlia/stripe.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Stripe.js failed to load."));
    document.head.appendChild(script);
  });
}

export function CheckoutForm() {
  const lines = useCartStore((state) => state.lines);
  const [checkoutMounted, setCheckoutMounted] = useState(false);
  const [isLoadingCheckout, setIsLoadingCheckout] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const submittingRef = useRef(false);
  const submitErrorRef = useRef<HTMLDivElement>(null);
  const embeddedCheckoutRef = useRef<StripeEmbeddedCheckout | null>(null);
  const quote = lines.length ? createCheckoutQuote(lines) : null;

  useEffect(() => {
    removeSessionValue(LEGACY_CONFIRMATION_STORAGE_KEY);
    removeSessionValue(CONFIRMATION_STORAGE_KEY);
  }, []);

  useEffect(() => {
    if (submitError) submitErrorRef.current?.focus();
  }, [submitError]);

  useEffect(() => () => {
    embeddedCheckoutRef.current?.destroy?.();
  }, []);

  const mountCheckout = useCallback(async () => {
    if (submittingRef.current) return;
    if (!quote || !lines.length) return;
    submittingRef.current = true;
    setIsLoadingCheckout(true);
    setSubmitError("");
    try {
      embeddedCheckoutRef.current?.destroy?.();
      setCheckoutMounted(false);
      const response = await fetch("/api/stripe/checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ lines }),
      });
      const data: { clientSecret?: string; publishableKey?: string; error?: string } = await response.json().catch(() => ({}));
      if (!response.ok || !data.clientSecret || !data.publishableKey) {
        throw new Error(data.error || "Stripe checkout could not be prepared.");
      }
      await loadStripeScript();
      const stripe = window.Stripe?.(data.publishableKey);
      if (!stripe) throw new Error("Stripe.js did not initialize.");
      const checkout = await stripe.createEmbeddedCheckoutPage({
        fetchClientSecret: async () => data.clientSecret!,
      });
      checkout.mount("#stripe-embedded-checkout");
      embeddedCheckoutRef.current = checkout;
      setCheckoutMounted(true);
    } catch {
      setSubmitError("We couldn't open secure payment. Please review your details and try again.");
    } finally {
      submittingRef.current = false;
      setIsLoadingCheckout(false);
    }
  }, [lines, quote]);

  useEffect(() => {
    if (!lines.length || checkoutMounted || submitError || isLoadingCheckout || submittingRef.current) return;
    void mountCheckout();
  }, [checkoutMounted, isLoadingCheckout, lines.length, mountCheckout, submitError]);

  if (!quote || !lines.length) {
    return <section className="checkout-success">
      <p className="eyebrow">Checkout</p>
      <h1>Your cart is empty</h1>
      <p>Add a craft kit before starting secure checkout.</p>
      <Link href="/shop" className="button">Continue shopping</Link>
    </section>;
  }

  return <div className="checkout-shell">
    <section className="checkout-form checkout-payment-area">
      <Link href="/" className="checkout-brand">{merchant.brandName}</Link>
      <div className="embedded-checkout-panel">
        <p className="eyebrow">Stripe secure payment</p>
        <h1>Secure checkout</h1>
        <p className="form-note">Email, U.S. shipping address, automatic tax, and card details are collected securely by Stripe.</p>
        {submitError && <div ref={submitErrorRef} className="checkout-submit-error" role="alert" tabIndex={-1}>
          {submitError}
          <button type="button" className="text-link" onClick={() => void mountCheckout()}>Try again</button>
        </div>}
        {isLoadingCheckout && <p className="checkout-loading">Loading secure payment…</p>}
        <div id="stripe-embedded-checkout" aria-live="polite" />
      </div>
    </section>
    <aside className="checkout-summary">
      <h2>Order summary</h2>
      {lines.map((line) => <div className="checkout-line" key={line.variantId}><img src={line.image} alt="" /><span>{line.title}<small>{line.variantTitle} · Qty {line.quantity}</small></span><strong>{formatMoney(line.price * line.quantity, line.currencyCode)}</strong></div>)}
      {quote && <div className="totals"><p><span>Subtotal</span><strong>{formatMoney(quote.subtotal, quote.currencyCode)}</strong></p><p><span>Shipping</span><strong>{quote.shipping ? formatMoney(quote.shipping, quote.currencyCode) : "Free"}</strong></p><p className="total"><span>Total</span><strong>{formatMoney(quote.total, quote.currencyCode)}</strong></p></div>}
    </aside>
  </div>;
}
