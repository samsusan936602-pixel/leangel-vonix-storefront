import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import * as React from "react";
import { CartDrawer } from "./cart-drawer";
import { useCartStore } from "@/store/cart-store";

const line = {
  variantId: "v-1",
  sku: "STARTER-SAGE",
  productHandle: "starter",
  title: "Starter kit",
  variantTitle: "Sage",
  price: 39.99,
  currencyCode: "USD",
  image: "/test.jpg",
  quantity: 2,
};

describe("CartDrawer", () => {
  beforeEach(() => {
    Object.assign(globalThis, { React });
    useCartStore.setState({ lines: [], open: false, message: null });
    document.body.style.overflow = "";
  });
  afterEach(cleanup);

  it("contains focus, closes with Escape, and restores the cart trigger", () => {
    render(<><button id="cart-trigger">Cart</button><CartDrawer /></>);
    act(() => useCartStore.getState().setOpen(true));
    const dialog = screen.getByRole("dialog", { name: "Shopping cart" });
    expect(dialog).toBeVisible();
    expect(within(dialog).getByRole("button", { name: "Close cart" })).toHaveFocus();
    expect(document.body).toHaveStyle({ overflow: "hidden" });

    fireEvent.keyDown(document, { key: "Escape" });

    expect(dialog).not.toBeVisible();
    expect(document.getElementById("cart-trigger")).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
  });

  it("announces a currency mismatch without changing the cart", () => {
    useCartStore.setState({ message: "currency-mismatch" });
    render(<CartDrawer />);
    expect(screen.getByRole("alert")).toHaveTextContent(/one currency/i);
    expect(useCartStore.getState().lines).toEqual([]);
  });

  it("wraps Tab and Shift+Tab between the last and first dialog controls", () => {
    useCartStore.setState({ lines: [line], open: true });
    render(<CartDrawer />);
    const dialog = screen.getByRole("dialog", { name: "Shopping cart" });
    const first = within(dialog).getByRole("button", { name: "Close cart" });
    const last = within(dialog).getByRole("link", { name: "View cart" });

    last.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(first).toHaveFocus();

    first.focus();
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(last).toHaveFocus();
  });

  it("returns escaped focus to the first dialog control", () => {
    useCartStore.setState({ lines: [line], open: true });
    render(<><button>Outside</button><CartDrawer /></>);
    const dialog = screen.getByRole("dialog", { name: "Shopping cart" });
    const first = within(dialog).getByRole("button", { name: "Close cart" });
    screen.getByRole("button", { name: "Outside" }).focus();

    fireEvent.keyDown(document, { key: "Tab" });

    expect(first).toHaveFocus();
  });

  it("dismisses the currency mismatch message", () => {
    useCartStore.setState({ message: "currency-mismatch" });
    render(<CartDrawer />);

    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(useCartStore.getState().message).toBeNull();
  });

  it("formats line and subtotal prices in the cart currency", () => {
    useCartStore.setState({ lines: [line], open: true });
    render(<CartDrawer />);
    const expected = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(79.98);

    expect(screen.getAllByText(expected)).toHaveLength(2);
  });

  it("removes a cart line", () => {
    useCartStore.setState({ lines: [line], open: true });
    render(<CartDrawer />);

    fireEvent.click(screen.getByRole("button", { name: "Remove" }));

    expect(screen.queryByText("Starter kit")).not.toBeInTheDocument();
    expect(useCartStore.getState().lines).toEqual([]);
  });
});
