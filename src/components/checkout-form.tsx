"use client";

import Link from "next/link";
import { CheckCircle } from "@phosphor-icons/react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { createCheckoutQuote, parseCheckoutConfirmation, validateCheckout } from "@/lib/checkout";
import type { CheckoutConfirmation, CheckoutErrors, CheckoutFields } from "@/lib/checkout";
import { commerce } from "@/lib/commerce";
import { useCartStore } from "@/store/cart-store";
import { merchant } from "@/config/merchant";
import { US_STATES_AND_DC } from "@/config/us-states";

const CONFIRMATION_STORAGE_KEY = "leangel-vonix-checkout-confirmation";
const LEGACY_CONFIRMATION_STORAGE_KEY = "qns-checkout-confirmation";

function readSessionValue(key: string): string | null {
  try {
    return typeof globalThis === "undefined" ? null : globalThis.sessionStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function writeSessionValue(key: string, value: string): void {
  try {
    if (typeof globalThis !== "undefined") globalThis.sessionStorage?.setItem(key, value);
  } catch {
    // Confirmation remains available in component state when persistence is denied.
  }
}

function removeSessionValue(key: string): void {
  try {
    if (typeof globalThis !== "undefined") globalThis.sessionStorage?.removeItem(key);
  } catch {
    // Cleanup is best-effort in privacy-restricted browser contexts.
  }
}

const initialFields: CheckoutFields = {
  email: "",
  firstName: "",
  lastName: "",
  address: "",
  city: "",
  region: "",
  postalCode: "",
};

const fieldOrder: (keyof CheckoutFields)[] = ["email", "firstName", "lastName", "address", "city", "region", "postalCode"];

function formatMoney(amount: number, currencyCode: string) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: currencyCode }).format(amount);
}

export function CheckoutForm() {
  const lines = useCartStore((state) => state.lines);
  const clear = useCartStore((state) => state.clear);
  const [fields, setFields] = useState(initialFields);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [confirmation, setConfirmation] = useState<CheckoutConfirmation | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const submittingRef = useRef(false);
  const submitErrorRef = useRef<HTMLDivElement>(null);
  const refs = useRef<Partial<Record<keyof CheckoutFields, HTMLInputElement | HTMLSelectElement | null>>>({});
  const quote = lines.length ? createCheckoutQuote(lines) : null;

  useEffect(() => {
    removeSessionValue(LEGACY_CONFIRMATION_STORAGE_KEY);
    const stored = readSessionValue(CONFIRMATION_STORAGE_KEY);
    if (lines.length) {
      if (stored) removeSessionValue(CONFIRMATION_STORAGE_KEY);
      return;
    }
    const parsed = parseCheckoutConfirmation(stored);
    if (parsed) setConfirmation(parsed);
    else if (stored) removeSessionValue(CONFIRMATION_STORAGE_KEY);
  }, [lines.length]);

  useEffect(() => {
    if (submitError) submitErrorRef.current?.focus();
  }, [submitError]);

  const updateField = (field: keyof CheckoutFields, value: string) => {
    setFields((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;
    const nextErrors = validateCheckout(fields);
    setErrors(nextErrors);
    const firstInvalid = fieldOrder.find((field) => nextErrors[field]);
    if (firstInvalid) {
      refs.current[firstInvalid]?.focus();
      return;
    }
    if (!quote || !lines.length) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError("");
    try {
      const result = await commerce.submitCheckout({ fields, lines, quote });
      writeSessionValue(CONFIRMATION_STORAGE_KEY, JSON.stringify(result));
      clear();
      setConfirmation(result);
    } catch {
      setSubmitError("We couldn't confirm your order. Please review your details and try again.");
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const fieldProps = (field: keyof CheckoutFields) => ({
    value: fields[field],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => updateField(field, event.target.value),
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `checkout-${field}-error` : undefined,
  });

  const errorFor = (field: keyof CheckoutFields) => errors[field]
    ? <p id={`checkout-${field}-error`} className="field-error">{errors[field]}</p>
    : null;

  if (confirmation) {
    return <section className="checkout-success">
      <CheckCircle weight="thin" />
      <p className="eyebrow">ORDER {confirmation.id}</p>
      <h1>Order confirmed</h1>
      <p>Your {merchant.brandName} order summary is ready.</p>
      <p>{confirmation.itemCount} items · {formatMoney(confirmation.total, confirmation.currencyCode)}</p>
      <Link href="/" className="button">Return home</Link>
    </section>;
  }

  return <div className="checkout-shell">
    <section className="checkout-form">
      <Link href="/" className="checkout-brand">{merchant.brandName}</Link>
      <form noValidate onSubmit={handleSubmit}>
        {submitError && <div ref={submitErrorRef} className="checkout-submit-error" role="alert" tabIndex={-1}>{submitError}</div>}
        <fieldset>
          <legend>Contact</legend>
          <label htmlFor="checkout-email">Email</label>
          <input id="checkout-email" ref={(element) => { refs.current.email = element; }} type="email" autoComplete="email" {...fieldProps("email")} />
          {errorFor("email")}
        </fieldset>
        <fieldset>
          <legend>Delivery</legend>
          <div className="form-grid">
            <div><label htmlFor="checkout-firstName">First name</label><input id="checkout-firstName" ref={(element) => { refs.current.firstName = element; }} autoComplete="given-name" {...fieldProps("firstName")} />{errorFor("firstName")}</div>
            <div><label htmlFor="checkout-lastName">Last name</label><input id="checkout-lastName" ref={(element) => { refs.current.lastName = element; }} autoComplete="family-name" {...fieldProps("lastName")} />{errorFor("lastName")}</div>
            <div className="wide"><label htmlFor="checkout-address">Address</label><input id="checkout-address" ref={(element) => { refs.current.address = element; }} autoComplete="street-address" {...fieldProps("address")} />{errorFor("address")}</div>
            <div><label htmlFor="checkout-city">City</label><input id="checkout-city" ref={(element) => { refs.current.city = element; }} autoComplete="address-level2" {...fieldProps("city")} />{errorFor("city")}</div>
            <div><label htmlFor="checkout-region">State</label><select id="checkout-region" ref={(element) => { refs.current.region = element; }} autoComplete="address-level1" {...fieldProps("region")}><option value="">Select state</option>{US_STATES_AND_DC.map(([code, name]) => <option value={code} key={code}>{name}</option>)}</select>{errorFor("region")}</div>
            <div><label htmlFor="checkout-postalCode">ZIP code</label><input id="checkout-postalCode" ref={(element) => { refs.current.postalCode = element; }} inputMode="numeric" autoComplete="postal-code" {...fieldProps("postalCode")} />{errorFor("postalCode")}</div>
          </div>
        </fieldset>
        <fieldset>
          <legend>Shipping method</legend>
          <label className="shipping-choice"><input type="radio" checked readOnly /><span>Ground shipping</span><strong>{quote?.shipping ? formatMoney(quote.shipping, quote.currencyCode) : "Free"}</strong></label>
        </fieldset>
        <button className="button button-full" type="submit" disabled={!quote || isSubmitting}>{isSubmitting ? "Confirming order" : "Place order"}{quote ? ` · ${formatMoney(quote.total, quote.currencyCode)}` : ""}</button>
      </form>
    </section>
    <aside className="checkout-summary">
      <h2>Order summary</h2>
      {lines.map((line) => <div className="checkout-line" key={line.variantId}><img src={line.image} alt="" /><span>{line.title}<small>{line.variantTitle} · Qty {line.quantity}</small></span><strong>{formatMoney(line.price * line.quantity, line.currencyCode)}</strong></div>)}
      {quote && <div className="totals"><p><span>Subtotal</span><strong>{formatMoney(quote.subtotal, quote.currencyCode)}</strong></p><p><span>Shipping</span><strong>{quote.shipping ? formatMoney(quote.shipping, quote.currencyCode) : "Free"}</strong></p><p className="total"><span>Total</span><strong>{formatMoney(quote.total, quote.currencyCode)}</strong></p></div>}
    </aside>
  </div>;
}
