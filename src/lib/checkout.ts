import { cartCurrency, cartSubtotal } from "./cart";
import type { CartLine } from "./types";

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

export function validateCheckout(fields: CheckoutFields): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (!/^\S+@\S+\.\S+$/.test(fields.email)) errors.email = "Enter a valid email address.";
  if (!fields.firstName.trim()) errors.firstName = "Enter your first name.";
  if (!fields.lastName.trim()) errors.lastName = "Enter your last name.";
  if (!fields.address.trim()) errors.address = "Enter your address.";
  if (!fields.city.trim()) errors.city = "Enter your city.";
  if (!fields.region.trim()) errors.region = "Select your state.";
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
