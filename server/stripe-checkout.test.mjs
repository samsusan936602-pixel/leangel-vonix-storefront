import { describe, expect, it } from "vitest";
import { buildCheckoutSessionParams } from "./stripe-checkout.mjs";

const usdProduct = {
  handle: "embroidery-kit",
  title: "Botanical Embroidery Kit",
  availability: "available",
  image: "/images/products/embroidery-kit.jpg",
  variants: [
    {
      id: "variant-usd",
      sku: "EMB-001",
      title: "Default",
      availableForSale: true,
      price: { amount: 42.5, currencyCode: "USD" },
    },
  ],
};

const eurProduct = {
  handle: "euro-kit",
  title: "Euro Kit",
  availability: "available",
  image: "/images/products/euro-kit.jpg",
  variants: [
    {
      id: "variant-eur",
      sku: "EUR-001",
      title: "Default",
      availableForSale: true,
      price: { amount: 12, currencyCode: "EUR" },
    },
  ],
};

describe("buildCheckoutSessionParams", () => {
  it("creates an embedded USD-only Checkout Session from authoritative catalog pricing", () => {
    const params = buildCheckoutSessionParams({
      origin: "https://voneliace.com",
      successPath: "/checkout/return",
      catalog: [usdProduct],
      cartLines: [{
        variantId: "variant-usd",
        productHandle: "embroidery-kit",
        price: 1,
        currencyCode: "USD",
        quantity: 1,
      }],
    });

    expect(params.ui_mode).toBe("embedded_page");
    expect(params.mode).toBe("payment");
    expect(params.currency).toBe("usd");
    expect(params.return_url).toBe("https://voneliace.com/checkout/return?session_id={CHECKOUT_SESSION_ID}");
    expect(params.automatic_tax).toEqual({ enabled: true });
    expect(params.shipping_address_collection).toEqual({ allowed_countries: ["US"] });
    expect(params.line_items).toEqual([{
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: 4250,
        product_data: {
          name: "Botanical Embroidery Kit",
          images: ["https://voneliace.com/images/products/embroidery-kit.jpg"],
          metadata: {
            handle: "embroidery-kit",
            sku: "EMB-001",
            variant_id: "variant-usd",
            variant_title: "Default",
          },
        },
      },
    }]);
    expect(params.shipping_options).toEqual([{
      shipping_rate_data: {
        display_name: "Ground shipping",
        fixed_amount: { amount: 795, currency: "usd" },
        type: "fixed_amount",
      },
    }]);
  });

  it("uses free shipping at 75 dollars or more", () => {
    const params = buildCheckoutSessionParams({
      origin: "https://voneliace.com",
      catalog: [usdProduct],
      cartLines: [{ variantId: "variant-usd", productHandle: "embroidery-kit", quantity: 2 }],
    });

    expect(params.shipping_options).toEqual([{
      shipping_rate_data: {
        display_name: "Free ground shipping",
        fixed_amount: { amount: 0, currency: "usd" },
        type: "fixed_amount",
      },
    }]);
  });

  it("rejects unavailable, missing, or non-USD cart contents", () => {
    expect(() => buildCheckoutSessionParams({
      origin: "https://voneliace.com",
      catalog: [eurProduct],
      cartLines: [{ variantId: "variant-eur", productHandle: "euro-kit", quantity: 1 }],
    })).toThrow(/USD/);

    expect(() => buildCheckoutSessionParams({
      origin: "https://voneliace.com",
      catalog: [usdProduct],
      cartLines: [{ variantId: "missing", productHandle: "embroidery-kit", quantity: 1 }],
    })).toThrow(/available/);
  });
});
