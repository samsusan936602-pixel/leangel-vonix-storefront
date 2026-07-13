import { cartCurrency, cartSubtotal } from "./cart";
import type { CartLine } from "./types";
import { US_STATES_AND_DC } from "@/config/us-states";

const validRegions = new Set<string>(US_STATES_AND_DC.map(([code]) => code));

export interface CheckoutFields {
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  region: string;
  postalCode: string;
}

export type CheckoutErrors = Partial<Record<keyof CheckoutFields, string>>;

export interface CheckoutQuote {
  currencyCode: string;
  subtotal: number;
  shipping: number;
  total: number;
}

export interface CheckoutConfirmation {
  id: string;
  createdAt: string;
  currencyCode: string;
  total: number;
  itemCount: number;
}

export function parseCheckoutConfirmation(value: string | null): CheckoutConfirmation | null {
  if (!value || value.length > 1_000) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const keys = Object.keys(parsed).sort();
    if (keys.join(",") !== "createdAt,currencyCode,id,itemCount,total") return null;
    const confirmation = parsed as Record<string, unknown>;
    if (typeof confirmation.id !== "string" || !/^LVX-[A-Z0-9]{8}$/.test(confirmation.id) ||
      typeof confirmation.createdAt !== "string" || !Number.isFinite(Date.parse(confirmation.createdAt)) ||
      typeof confirmation.currencyCode !== "string" || !/^[A-Z]{3}$/.test(confirmation.currencyCode) ||
      typeof confirmation.total !== "number" || !Number.isFinite(confirmation.total) || confirmation.total < 0 || confirmation.total > 1_000_000 ||
      typeof confirmation.itemCount !== "number" || !Number.isInteger(confirmation.itemCount) || confirmation.itemCount < 1 || confirmation.itemCount > 1_000) return null;
    return confirmation as unknown as CheckoutConfirmation;
  } catch { return null; }
}

export function validateCheckout(fields: CheckoutFields): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (!/^\S+@\S+\.\S+$/.test(fields.email)) errors.email = "Enter a valid email address.";
  if (!fields.firstName.trim()) errors.firstName = "Enter your first name.";
  if (!fields.lastName.trim()) errors.lastName = "Enter your last name.";
  if (!fields.address.trim()) errors.address = "Enter your address.";
  if (!fields.city.trim()) errors.city = "Enter your city.";
  if (!validRegions.has(fields.region)) errors.region = fields.region.trim()
    ? "Select a valid U.S. state or the District of Columbia."
    : "Select your state.";
  if (!/^\d{5}$/.test(fields.postalCode)) errors.postalCode = "Enter a valid 5-digit ZIP code.";
  return errors;
}

export function createCheckoutQuote(lines: CartLine[]): CheckoutQuote {
  const currencyCode = cartCurrency(lines);
  if (!currencyCode) throw new Error("Cart is empty");
  const subtotal = cartSubtotal(lines);
  const shipping = subtotal >= 75 ? 0 : 7.95;
  return { currencyCode, subtotal, shipping, total: subtotal + shipping };
}
