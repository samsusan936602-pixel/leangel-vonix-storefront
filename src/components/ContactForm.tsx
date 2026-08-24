"use client";

import Script from "next/script";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";

type TurnstileApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

type FormState = {
  name: string;
  email: string;
  topic: string;
  orderNumber: string;
  message: string;
  website: string;
};

const initialForm: FormState = {
  name: "",
  email: "",
  topic: "other",
  orderNumber: "",
  message: "",
  website: ""
};

const orderTopics = new Set(["order", "returns", "warranty"]);

export function ContactForm() {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";
  const [form, setForm] = useState(initialForm);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [turnstileToken, setTurnstileToken] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const turnstileContainer = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);

  const renderTurnstile = useCallback(() => {
    if (!siteKey || !turnstileContainer.current || !window.turnstile || widgetId.current) return;
    widgetId.current = window.turnstile.render(turnstileContainer.current, {
      sitekey: siteKey,
      theme: "light",
      callback: (token: string) => setTurnstileToken(token),
      "expired-callback": () => setTurnstileToken(""),
      "error-callback": () => setTurnstileToken("")
    });
  }, [siteKey]);

  useEffect(() => {
    renderTurnstile();
    return () => {
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [renderTurnstile]);

  function updateField(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!turnstileToken) {
      setStatus("error");
      setMessage("Please complete the security check before sending your message.");
      return;
    }

    setStatus("submitting");
    setMessage("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, turnstileToken, startedAt })
      });
      const result = await response.json() as {
        ok?: boolean;
        requestId?: string;
        code?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok || !result.ok || !result.requestId) {
        const firstFieldError = result.fieldErrors ? Object.values(result.fieldErrors)[0] : undefined;
        throw new Error(
          firstFieldError ??
          (result.code === "RATE_LIMITED"
            ? "Too many requests. Please wait ten minutes or email us directly."
            : "We could not send your message. Please try again or email us directly.")
        );
      }

      setStatus("success");
      setMessage(`Message sent. Your support request is ${result.requestId}.`);
      setForm(initialForm);
      setStartedAt(Date.now());
      setTurnstileToken("");
      if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "We could not send your message. Please try again.");
      setTurnstileToken("");
      if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
    }
  }

  const orderNumberRequired = orderTopics.has(form.topic);

  return (
    <section className="contact-form-panel" aria-labelledby="contact-form-heading">
      <div className="contact-form-panel__intro">
        <span className="micro">Secure support form</span>
        <h2 id="contact-form-heading">How can we help?</h2>
        <p>
          Send the details below. For product damage or warranty photos, submit the form first and reply to our
          confirmation email with the images attached.
        </p>
      </div>

      <form className="contact-form" onSubmit={submit}>
        <div className="contact-form__grid">
          <label>
            <span>Name</span>
            <input name="name" value={form.name} onChange={(event) => updateField("name", event.target.value)} minLength={2} maxLength={100} autoComplete="name" required />
          </label>
          <label>
            <span>Email</span>
            <input name="email" type="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} maxLength={254} autoComplete="email" required />
          </label>
          <label>
            <span>Topic</span>
            <select name="topic" value={form.topic} onChange={(event) => updateField("topic", event.target.value)}>
              <option value="order">Order help</option>
              <option value="returns">Returns and refunds</option>
              <option value="warranty">Warranty claim</option>
              <option value="privacy">Privacy request</option>
              <option value="accessibility">Accessibility feedback</option>
              <option value="other">Other question</option>
            </select>
          </label>
          <label>
            <span>Order number {orderNumberRequired ? "(required)" : "(optional)"}</span>
            <input name="orderNumber" value={form.orderNumber} onChange={(event) => updateField("orderNumber", event.target.value)} minLength={orderNumberRequired ? 3 : undefined} maxLength={64} autoComplete="off" required={orderNumberRequired} />
          </label>
          <label className="contact-form__message">
            <span>Message</span>
            <textarea name="message" value={form.message} onChange={(event) => updateField("message", event.target.value)} minLength={10} maxLength={5000} rows={7} required />
            <small>{form.message.length}/5000</small>
          </label>
        </div>

        <label className="contact-form__honeypot" aria-hidden="true">
          Website
          <input name="website" value={form.website} onChange={(event) => updateField("website", event.target.value)} tabIndex={-1} autoComplete="off" />
        </label>

        {siteKey ? (
          <>
            <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={renderTurnstile} onLoad={renderTurnstile} />
            <div className="contact-form__turnstile" ref={turnstileContainer} aria-label="Security verification" />
          </>
        ) : (
          <p className="contact-form__configuration">Secure form verification is temporarily unavailable.</p>
        )}

        <div className="contact-form__actions">
          <button className="button button--lime" type="submit" disabled={status === "submitting" || !siteKey}>
            {status === "submitting" ? "Sending…" : "Send support request"}
          </button>
          <p>Prefer email? Write to <a href="mailto:support@langorace.com">support@langorace.com</a>.</p>
        </div>

        <p className={`contact-form__status contact-form__status--${status}`} role="status" aria-live="polite">{message}</p>
      </form>
    </section>
  );
}
