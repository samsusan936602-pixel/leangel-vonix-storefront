import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import { useCartStore } from "@/store/cart-store";
import { CheckoutForm } from "./checkout-form";
import { catalog } from "@/lib/catalog";

const checkoutProduct = catalog.find((product) => product.variants.some((variant) => variant.availableForSale && variant.price.currencyCode === "USD"))!;
const checkoutVariant = checkoutProduct.variants.find((variant) => variant.availableForSale && variant.price.currencyCode === "USD")!;
const line = {
  variantId: checkoutVariant.id,
  sku: checkoutVariant.sku,
  productHandle: checkoutProduct.handle,
  title: checkoutProduct.title,
  variantTitle: checkoutVariant.title,
  price: checkoutVariant.price.amount,
  currencyCode: checkoutVariant.price.currencyCode,
  image: checkoutProduct.image,
  quantity: 1,
};

function seedUsdCart() {
  useCartStore.setState({ lines: [line], open: false, message: null });
}

describe("CheckoutForm", () => {
  let mountStripeCheckout: ReturnType<typeof vi.fn>;
  let createEmbeddedCheckoutPage: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    Object.assign(globalThis, { React });
    mountStripeCheckout = vi.fn((selector: string) => {
      const target = document.querySelector(selector);
      if (target) target.textContent = "Stripe card, shipping, and tax fields mounted";
    });
    createEmbeddedCheckoutPage = vi.fn(async () => ({ mount: mountStripeCheckout, destroy: vi.fn() }));
    Object.assign(window, { Stripe: vi.fn(() => ({ createEmbeddedCheckoutPage })) });
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({
      clientSecret: "cs_live_secret_test",
      publishableKey: "pk_live_test",
    }), { status: 200, headers: { "Content-Type": "application/json" } })));
    sessionStorage.clear();
    seedUsdCart();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("mounts embedded Stripe checkout directly instead of rendering a duplicate delivery form", async () => {
    render(<CheckoutForm />);

    expect(screen.getByRole("heading", { name: "Secure checkout" })).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "Email" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Delivery" })).not.toBeInTheDocument();

    expect(await screen.findByText("Stripe card, shipping, and tax fields mounted")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith("/api/stripe/checkout-session", expect.objectContaining({ method: "POST" }));
    const [, requestOptions] = vi.mocked(fetch).mock.calls[0];
    expect(JSON.parse(String(requestOptions?.body))).toEqual({ lines: [line] });
    expect(window.Stripe).toHaveBeenCalledWith("pk_live_test");
    expect(createEmbeddedCheckoutPage).toHaveBeenCalledTimes(1);
    expect(mountStripeCheckout).toHaveBeenCalledWith("#stripe-embedded-checkout");
  });

  it("shows order totals while Stripe checkout loads", async () => {
    render(<CheckoutForm />);

    expect(screen.getByRole("heading", { name: "Order summary" })).toBeInTheDocument();
    expect(screen.getByText(line.title)).toBeInTheDocument();
    expect(screen.getByText("Loading secure payment…")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText("Loading secure payment…")).not.toBeInTheDocument());
  });

  it("renders a retryable error when Stripe checkout cannot be prepared", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ error: "Payment service is unavailable." }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })));

    render(<CheckoutForm />);

    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn't open secure payment.");
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
    expect(useCartStore.getState().lines).toEqual([line]);
  });

  it("does not create a payment session for an empty cart", () => {
    useCartStore.setState({ lines: [], open: false, message: null });

    render(<CheckoutForm />);

    expect(screen.getByRole("heading", { name: "Your cart is empty" })).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });
});
