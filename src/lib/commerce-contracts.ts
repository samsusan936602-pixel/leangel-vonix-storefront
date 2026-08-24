import type { CartLine, Product, ProductVariant } from "./types";

export type AddCartLineInput = {
  productId: string;
  variantId: string;
  quantity: number;
};

export type CheckoutEstimate = {
  subtotal: number;
  shipping: number;
  taxLabel: string;
  total: number;
  notice: string;
};

export type CheckoutStep = "contact" | "shipping" | "payment" | "review";
export type PromoCode = "DINK10" | "FREESHIP";
export type ShippingMethodId = "standard" | "expedited";

export const promoPreviewCodes: Record<PromoCode, { label: string; discountRate?: number; freeShipping?: boolean }> = {
  DINK10: { label: "DINK10 = 10% off preview", discountRate: 0.1 },
  FREESHIP: { label: "FREESHIP = free shipping preview", freeShipping: true }
};

export const shippingPreviewMethods: Record<ShippingMethodId, { label: string; amount: number }> = {
  standard: { label: "Standard 5-8 business days", amount: 9 },
  expedited: { label: "Expedited 2-4 business days", amount: 19 }
};

export type NewsletterInput = {
  email: string;
  source: "footer" | "home" | "policy";
};

export type PrivacyPreferenceInput = {
  saleOrShareOptOut: boolean;
  analyticsAllowed: boolean;
  marketingAllowed: boolean;
};

export function makeLineId(input: AddCartLineInput) {
  return `${input.productId}:${input.variantId}`;
}

export function estimateCheckout(lines: CartLine[], products: Product[]): CheckoutEstimate {
  const subtotal = lines.reduce((sum, line) => {
    const product = products.find((item) => item.id === line.productId);
    const variant: ProductVariant | undefined = product?.variants.find((item) => item.id === line.variantId);
    return sum + (variant?.price ?? product?.price ?? 0) * line.quantity;
  }, 0);
  const shipping = subtotal >= 150 || subtotal === 0 ? 0 : 9;
  const estimatedTax = subtotal * 0.0825;

  return {
    subtotal,
    shipping,
    taxLabel: "Estimated tax shown for preview only",
    total: subtotal + shipping + estimatedTax,
    notice: "Final tax and selected shipping are confirmed inside Stripe before payment."
  };
}
