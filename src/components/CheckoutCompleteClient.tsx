"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import { useStorefront } from "./StorefrontProvider";
import { useEffect, useRef, useState } from "react";

type SessionSummary = {
  ok: boolean;
  id?: string;
  paymentStatus?: string;
  customerEmail?: string | null;
  amountTotal?: number | null;
  currency?: string | null;
};

export function CheckoutCompleteClient({ sessionId }: { sessionId?: string }) {
  const { clearCart } = useStorefront();
  const cartCleared = useRef(false);
  const [summary, setSummary] = useState<SessionSummary | null>(null);

  useEffect(() => {
    if (cartCleared.current) return;
    cartCleared.current = true;
    clearCart();
  }, [clearCart]);

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    fetch(`/api/stripe/session?session_id=${encodeURIComponent(sessionId)}`)
      .then((response) => response.json())
      .then((data: SessionSummary) => {
        if (!cancelled) setSummary(data);
      })
      .catch(() => {
        if (!cancelled) setSummary({ ok: false });
      });
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  const total = typeof summary?.amountTotal === "number" ? formatPrice(summary.amountTotal / 100) : null;

  return (
    <main>
      <section className="subpage-hero checkout-hero">
        <div>
          <span className="micro">Order received</span>
          <h1>Payment complete</h1>
          <p>Thanks for your order. A Stripe receipt and order notification will be sent by email.</p>
        </div>
      </section>
      <section className="policy-action checkout-complete">
        <CheckCircle2 size={34} aria-hidden="true" />
        <h2>We are preparing your order.</h2>
        {summary?.id ? <p>Stripe session: {summary.id}</p> : null}
        {summary?.customerEmail ? <p>Receipt email: {summary.customerEmail}</p> : null}
        {total ? <p>Total paid: {total}</p> : null}
        <div className="checkout-complete__actions">
          <Link className="button button--lime" href="/">Continue shopping</Link>
          <Link className="button button--ghost" href="/contact">Contact support</Link>
        </div>
      </section>
    </main>
  );
}
