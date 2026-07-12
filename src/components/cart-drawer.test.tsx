import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import * as React from "react";
import { CartDrawer } from "./cart-drawer";
import { useCartStore } from "@/store/cart-store";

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
});
