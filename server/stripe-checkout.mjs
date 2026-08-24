const USD = "usd";
const PAID_SHIPPING_CENTS = 795;
const FREE_SHIPPING_THRESHOLD_CENTS = 7500;
const MAX_LINE_QUANTITY = 50;

function toCents(amount) {
  return Math.round(Number(amount) * 100);
}

function cleanOrigin(origin) {
  const parsed = new URL(origin);
  return `${parsed.protocol}//${parsed.host}`;
}

function absoluteImageUrl(origin, image) {
  if (!image || typeof image !== "string") return undefined;
  try {
    return new URL(image, cleanOrigin(origin)).toString();
  } catch {
    return undefined;
  }
}

function findPurchasableVariant(catalog, line) {
  const product = catalog.find((entry) => entry?.handle === line?.productHandle);
  const variant = product?.variants?.find((entry) => entry?.id === line?.variantId);
  if (!product || product.availability !== "available" || !variant?.availableForSale) {
    throw new Error("One or more cart items are no longer available.");
  }
  if (variant.price?.currencyCode !== "USD") {
    throw new Error("Only USD products can be checked out.");
  }
  return { product, variant };
}

function normalizeQuantity(quantity) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_LINE_QUANTITY) {
    throw new Error("Cart item quantity is invalid.");
  }
  return quantity;
}

export function buildCheckoutSessionParams({
  origin,
  successPath = "/checkout/return",
  catalog,
  cartLines,
  customerEmail,
} = {}) {
  if (!origin) throw new Error("Checkout origin is required.");
  if (!Array.isArray(catalog)) throw new Error("Checkout catalog is required.");
  if (!Array.isArray(cartLines) || cartLines.length === 0) throw new Error("Cart is empty.");

  const siteOrigin = cleanOrigin(origin);
  const reconciled = cartLines.map((line) => {
    const { product, variant } = findPurchasableVariant(catalog, line);
    const quantity = normalizeQuantity(line.quantity);
    const unitAmount = toCents(variant.price.amount);
    if (unitAmount < 1) throw new Error("Cart item price is invalid.");
    return { product, variant, quantity, unitAmount };
  });

  const subtotalCents = reconciled.reduce((sum, line) => sum + line.unitAmount * line.quantity, 0);
  const shippingCents = subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : PAID_SHIPPING_CENTS;
  const shippingName = shippingCents === 0 ? "Free ground shipping" : "Ground shipping";

  const params = {
    mode: "payment",
    ui_mode: "embedded_page",
    currency: USD,
    return_url: `${siteOrigin}${successPath}?session_id={CHECKOUT_SESSION_ID}`,
    automatic_tax: { enabled: true },
    shipping_address_collection: { allowed_countries: ["US"] },
    shipping_options: [{
      shipping_rate_data: {
        display_name: shippingName,
        fixed_amount: { amount: shippingCents, currency: USD },
        type: "fixed_amount",
      },
    }],
    metadata: {
      source: "voneliace.com",
      support_email: "support@voneliace.com",
      cart_subtotal_cents: String(subtotalCents),
      shipping_cents: String(shippingCents),
    },
    line_items: reconciled.map(({ product, variant, quantity, unitAmount }) => {
      const image = absoluteImageUrl(siteOrigin, product.image);
      return {
        quantity,
        price_data: {
          currency: USD,
          unit_amount: unitAmount,
          product_data: {
            name: product.title,
            ...(image ? { images: [image] } : {}),
            metadata: {
              handle: product.handle,
              sku: variant.sku,
              variant_id: variant.id,
              variant_title: variant.title,
            },
          },
        },
      };
    }),
  };

  if (customerEmail && /^\S+@\S+\.\S+$/.test(customerEmail)) {
    params.customer_email = customerEmail;
  }

  return params;
}
