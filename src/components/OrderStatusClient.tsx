"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2 } from "lucide-react";

export function OrderStatusClient() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <main>
      <section className="subpage-hero">
        <div>
          <span className="micro">Order status</span>
          <h1>Preview an order lookup surface.</h1>
          <p>No real order lookup is performed. No email is sent. No shipping carrier is contacted.</p>
        </div>
      </section>

      <section className="service-layout">
        <form className="account-form service-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input type="email" name="email" required placeholder="you@example.com" />
          </label>
          <label>
            Order number
            <input name="orderNumber" required placeholder="DL-Preview-1001" />
          </label>
          <button className="button button--lime" type="submit">Preview order status</button>
        </form>
        <aside className="service-preview-card">
          {submitted ? (
            <>
              <CheckCircle2 size={24} aria-hidden="true" />
              <strong>Preview request received</strong>
              <p>This static page only demonstrates the customer service flow. A live store needs authenticated order data and carrier integration.</p>
            </>
          ) : (
            <>
              <strong>Preview boundaries</strong>
              <p>No real order lookup is performed. No email is sent. No shipping carrier is contacted.</p>
            </>
          )}
        </aside>
      </section>
    </main>
  );
}
