import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import { useCartStore } from "@/store/cart-store";
import { CheckoutForm } from "./checkout-form";
import { commerce } from "@/lib/commerce";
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
  quantity: 2,
};

function seedUsdCart() {
  useCartStore.setState({ lines: [line], open: false, message: null });
}

function fillValidCheckoutFields(region = "WA") {
  fireEvent.change(screen.getByRole("textbox", { name: "Email" }), { target: { value: "maker@example.com" } });
  fireEvent.change(screen.getByRole("textbox", { name: "First name" }), { target: { value: "River" } });
  fireEvent.change(screen.getByRole("textbox", { name: "Last name" }), { target: { value: "Stone" } });
  fireEvent.change(screen.getByRole("textbox", { name: "Address" }), { target: { value: "10 Pine Street" } });
  fireEvent.change(screen.getByRole("textbox", { name: "City" }), { target: { value: "Boulder" } });
  fireEvent.change(screen.getByRole("combobox", { name: "State" }), { target: { value: region } });
  fireEvent.change(screen.getByRole("textbox", { name: "ZIP code" }), { target: { value: "80301" } });
}

describe("CheckoutForm", () => {
  beforeEach(() => {
    Object.assign(globalThis, { React });
    sessionStorage.clear();
    seedUsdCart();
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("focuses the first invalid field and renders associated errors", async () => {
    render(<CheckoutForm />);
    fireEvent.click(screen.getByRole("button", { name: /place order/i }));

    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveFocus();
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveAttribute("aria-describedby", "checkout-email-error");
  });

  it("shows and stores a browser-session confirmation without external side-effect claims", async () => {
    render(<CheckoutForm />);
    fillValidCheckoutFields();
    fireEvent.click(screen.getByRole("button", { name: /place order/i }));

    expect(await screen.findByRole("heading", { name: "Order confirmed" })).toBeInTheDocument();
    expect(screen.queryByText(/paid|email sent|shipped|reserved|demo/i)).not.toBeInTheDocument();
    await waitFor(() => expect(sessionStorage.getItem("leangel-vonix-checkout-confirmation")).not.toBeNull());
    expect(screen.getByText(/^ORDER LVX-/)).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/QNS/i);
    expect(useCartStore.getState().lines).toEqual([]);
  });

  it("submits once while pending and recovers from adapter failure", async () => {
    let reject!: (error: Error) => void;
    const pending = new Promise<never>((_, rejectPromise) => { reject = rejectPromise; });
    const submit = vi.spyOn(commerce, "submitCheckout").mockReturnValueOnce(pending);
    render(<CheckoutForm />);
    fillValidCheckoutFields();
    const button = screen.getByRole("button", { name: /place order/i });
    fireEvent.click(button); fireEvent.click(button);
    expect(submit).toHaveBeenCalledTimes(1);
    expect(button).toBeDisabled();
    reject(new Error("nope"));
    expect(await screen.findByRole("alert")).toHaveFocus();
    expect(useCartStore.getState().lines).toEqual([line]);
    expect(button).not.toBeDisabled();
    submit.mockRestore();
  });

  it("restores only a valid minimal confirmation after refresh", async () => {
    useCartStore.setState({ lines: [], open: false, message: null });
    sessionStorage.setItem("leangel-vonix-checkout-confirmation", JSON.stringify({ id: "LVX-1234ABCD", createdAt: new Date().toISOString(), currencyCode: "USD", total: 87.93, itemCount: 2 }));
    render(<CheckoutForm />);
    expect(await screen.findByRole("heading", { name: "Order confirmed" })).toBeInTheDocument();
    cleanup();
    sessionStorage.setItem("leangel-vonix-checkout-confirmation", JSON.stringify({ id: "x", total: 1e99, extra: "bad" }));
    render(<CheckoutForm />);
    expect(screen.queryByRole("heading", { name: "Order confirmed" })).not.toBeInTheDocument();
    expect(sessionStorage.getItem("leangel-vonix-checkout-confirmation")).toBeNull();
  });

  it("ignores an old confirmation when a reconciled cart has items", () => {
    sessionStorage.setItem("leangel-vonix-checkout-confirmation", JSON.stringify({ id: "LVX-1234ABCD", createdAt: new Date().toISOString(), currencyCode: "USD", total: 87.93, itemCount: 2 }));
    render(<CheckoutForm />);
    expect(screen.queryByRole("heading", { name: "Order confirmed" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /place order/i })).toBeInTheDocument();
    expect(sessionStorage.getItem("leangel-vonix-checkout-confirmation")).toBeNull();
  });

  it("offers all states and DC, including a valid state outside the original three", () => {
    render(<CheckoutForm />);
    const state = screen.getByRole("combobox", { name: "State" });
    expect(state).toHaveDisplayValue("Select state");
    expect(screen.getByRole("option", { name: "Washington" })).toHaveValue("WA");
    expect(screen.getByRole("option", { name: "District of Columbia" })).toHaveValue("DC");
    expect(within(state).getAllByRole("option")).toHaveLength(52);
  });

  it("removes stale legacy confirmation storage without restoring it", () => {
    useCartStore.setState({ lines: [], open: false, message: null });
    sessionStorage.setItem("qns-checkout-confirmation", JSON.stringify({ id: "QNS-1234ABCD" }));
    render(<CheckoutForm />);
    expect(sessionStorage.getItem("qns-checkout-confirmation")).toBeNull();
    expect(screen.queryByRole("heading", { name: "Order confirmed" })).not.toBeInTheDocument();
  });

  it("renders and confirms when session storage access is denied", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(function denySessionRead(this: Storage, _key: string) {
      if (this === sessionStorage) throw new DOMException("denied", "SecurityError");
      return null;
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(function denySessionWrite(this: Storage, _key: string, _value: string) {
      if (this === sessionStorage) throw new DOMException("denied", "SecurityError");
    });
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(function denySessionRemoval(this: Storage, _key: string) {
      if (this === sessionStorage) throw new DOMException("denied", "SecurityError");
    });

    expect(() => render(<CheckoutForm />)).not.toThrow();
    fillValidCheckoutFields();
    fireEvent.click(screen.getByRole("button", { name: /place order/i }));
    expect(await screen.findByRole("heading", { name: "Order confirmed" })).toBeInTheDocument();
  });
});
