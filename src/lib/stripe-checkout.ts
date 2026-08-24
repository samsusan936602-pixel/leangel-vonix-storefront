import Stripe from "stripe";
import { products } from "./catalog";
import { shippingPreviewMethods } from "./commerce-contracts";
import type { CartLine } from "./types";

export const stripeApiVersion = "2026-07-29.dahlia";
export const stripeCurrency = "usd";
export const orderNotificationEmail = "jennymazak12@gmail.com";

export type CheckoutLineInput = Pick<CartLine, "productId" | "variantId" | "quantity">;

type BuildCheckoutSessionInput = {
  origin: string;
  lines: CheckoutLineInput[];
};

type ParsedLine = {
  productId: string;
  variantId: string;
  quantity: number;
  name: string;
  variantLabel: string;
  description: string;
  image: string;
  unitAmount: number;
};

export class CheckoutValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CheckoutValidationError";
  }
}

function cents(value: number) {
  return Math.round(value * 100);
}

function cleanOrigin(origin: string) {
  const fallback = "https://langorace.com";
  try {
    const parsed = new URL(origin || fallback);
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return fallback;
  }
}

function shortCartMetadata(lines: ParsedLine[]) {
  return JSON.stringify(
    lines.map((line) => ({
      productId: line.productId,
      variantId: line.variantId,
      quantity: line.quantity
    }))
  );
}

export function parseCheckoutLines(lines: CheckoutLineInput[]): ParsedLine[] {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new CheckoutValidationError("Your cart is empty.");
  }
  if (lines.length > 50) {
    throw new CheckoutValidationError("Your cart has too many line items.");
  }

  return lines.map((line) => {
    if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 12) {
      throw new CheckoutValidationError("Item quantity must be between 1 and 12.");
    }

    const product = products.find((item) => item.id === line.productId);
    const variant = product?.variants.find((item) => item.id === line.variantId);
    if (!product || !variant) {
      throw new CheckoutValidationError("Unavailable item in cart.");
    }

    return {
      productId: product.id,
      variantId: variant.id,
      quantity: line.quantity,
      name: product.name,
      variantLabel: variant.label,
      description: product.tagline,
      image: variant.variantImage || product.image,
      unitAmount: cents(variant.price)
    };
  });
}

export function buildCheckoutSessionParams(input: BuildCheckoutSessionInput): Stripe.Checkout.SessionCreateParams {
  const origin = cleanOrigin(input.origin);
  const parsedLines = parseCheckoutLines(input.lines);
  const subtotal = parsedLines.reduce((sum, line) => sum + line.unitAmount * line.quantity, 0);
  const standardShippingAmount = subtotal >= 15_000 ? 0 : cents(shippingPreviewMethods.standard.amount);

  return {
    mode: "payment",
    ui_mode: "embedded_page",
    currency: stripeCurrency,
    locale: "en",
    return_url: `${origin}/checkout/complete?session_id={CHECKOUT_SESSION_ID}`,
    billing_address_collection: "auto",
    customer_creation: "always",
    phone_number_collection: { enabled: true },
    shipping_address_collection: { allowed_countries: ["US"] },
    automatic_tax: { enabled: true },
    allow_promotion_codes: true,
    metadata: {
      source: "langorace-web",
      cart: shortCartMetadata(parsedLines)
    },
    payment_intent_data: {
      metadata: {
        source: "langorace-web",
        cart: shortCartMetadata(parsedLines)
      }
    },
    line_items: parsedLines.map((line) => ({
      quantity: line.quantity,
      price_data: {
        currency: stripeCurrency,
        unit_amount: line.unitAmount,
        tax_behavior: "exclusive",
        product_data: {
          name: `${line.name} - ${line.variantLabel}`,
          description: line.description,
          images: [`${origin}${line.image}`],
          metadata: {
            productId: line.productId,
            variantId: line.variantId
          },
          tax_code: "txcd_99999999"
        }
      }
    })),
    shipping_options: [
      {
        shipping_rate_data: {
          display_name: shippingPreviewMethods.standard.label,
          type: "fixed_amount",
          fixed_amount: { amount: standardShippingAmount, currency: stripeCurrency },
          tax_behavior: "exclusive",
          tax_code: "txcd_92010001",
          delivery_estimate: {
            minimum: { unit: "business_day", value: 5 },
            maximum: { unit: "business_day", value: 8 }
          }
        }
      },
      {
        shipping_rate_data: {
          display_name: shippingPreviewMethods.expedited.label,
          type: "fixed_amount",
          fixed_amount: { amount: cents(shippingPreviewMethods.expedited.amount), currency: stripeCurrency },
          tax_behavior: "exclusive",
          tax_code: "txcd_92010001",
          delivery_estimate: {
            minimum: { unit: "business_day", value: 2 },
            maximum: { unit: "business_day", value: 4 }
          }
        }
      }
    ]
  };
}

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) throw new Error("Missing STRIPE_SECRET_KEY");
  return new Stripe(key, { apiVersion: stripeApiVersion });
}
