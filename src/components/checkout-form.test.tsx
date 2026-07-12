import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import * as React from "react";
import { useCartStore } from "@/store/cart-store";
import { CheckoutForm } from "./checkout-form";

const line = {
  variantId: "v-1",
  productHandle: "starter",
  title: "Starter kit",
  variantTitle: "Sage",
  price: 39.99,
  currencyCode: "USD",
  image: "/test.jpg",
  quantity: 2,
};

function seedUsdCart() {
  useCartStore.setState({ lines: [line], open: false, message: null });
}

function fillValidCheckoutFields() {
  fireEvent.change(screen.getByRole("textbox", { name: "Email" }), { target: { value: "maker@example.com" } });
  fireEvent.change(screen.getByRole("textbox", { name: "First name" }), { target: { value: "River" } });
  fireEvent.change(screen.getByRole("textbox", { name: "Last name" }), { target: { value: "Stone" } });
  fireEvent.change(screen.getByRole("textbox", { name: "Address" }), { target: { value: "10 Pine Street" } });
  fireEvent.change(screen.getByRole("textbox", { name: "City" }), { target: { value: "Boulder" } });
  fireEvent.change(screen.getByRole("combobox", { name: "State" }), { target: { value: "CO" } });
  fireEvent.change(screen.getByRole("textbox", { name: "ZIP code" }), { target: { value: "80301" } });
}

describe("CheckoutForm", () => {
  beforeEach(() => {
    Object.assign(globalThis, { React });
    sessionStorage.clear();
    seedUsdCart();
  });
  afterEach(cleanup);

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
    await waitFor(() => expect(sessionStorage.getItem("qns-checkout-confirmation")).not.toBeNull());
    expect(useCartStore.getState().lines).toEqual([]);
  });
});
