"use client";

import Link from "next/link";
import { CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { merchant } from "@/config/merchant";

interface SessionStatus {
  status?: string;
  paymentStatus?: string;
  customerEmail?: string;
  amountTotal?: number;
  currency?: string;
}

function formatMoney(cents?: number, currency = "usd") {
  if (!Number.isFinite(cents)) return "";
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format((cents ?? 0) / 100);
}

export default function CheckoutReturnPage() {
  const [status, setStatus] = useState<SessionStatus | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const sessionId = new URLSearchParams(window.location.search).get("session_id");
    if (!sessionId) {
      setError("Missing checkout session.");
      return;
    }
    fetch(`/api/stripe/session?session_id=${encodeURIComponent(sessionId)}`, { headers: { Accept: "application/json" } })
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("Could not retrieve checkout session.")))
      .then((data: SessionStatus) => setStatus(data))
      .catch(() => setError("We could not confirm the payment status. Please contact Customer Care if you were charged."));
  }, []);

  if (error) {
    return <section className="checkout-success">
      <WarningCircle weight="thin" />
      <p className="eyebrow">Checkout status</p>
      <h1>We need to check this order</h1>
      <p>{error}</p>
      <a className="text-link" href={`mailto:${merchant.supportEmail}`}>{merchant.supportEmail}</a>
    </section>;
  }

  if (!status) {
    return <section className="checkout-success">
      <p className="eyebrow">Checkout status</p>
      <h1>Confirming your payment</h1>
      <p>One moment while we verify your Stripe checkout session.</p>
    </section>;
  }

  if (status.status === "open") {
    return <section className="checkout-success">
      <WarningCircle weight="thin" />
      <p className="eyebrow">Checkout still open</p>
      <h1>Payment was not completed</h1>
      <p>You can return to checkout and try again.</p>
      <Link href="/checkout" className="button">Back to checkout</Link>
    </section>;
  }

  return <section className="checkout-success">
    <CheckCircle weight="thin" />
    <p className="eyebrow">Payment received</p>
    <h1>Thank you for your order</h1>
    <p>
      We received your secure Stripe payment{status.amountTotal ? ` for ${formatMoney(status.amountTotal, status.currency)}` : ""}.
      {status.customerEmail ? ` A confirmation will be sent to ${status.customerEmail}.` : ""}
    </p>
    <p>If you have any questions, contact <a href={`mailto:${merchant.supportEmail}`}>{merchant.supportEmail}</a>.</p>
    <Link href="/shop" className="text-link">Continue shopping</Link>
  </section>;
}
