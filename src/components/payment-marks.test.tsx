import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import * as React from "react";
import { PaymentMarks } from "./payment-marks";

Object.assign(globalThis, { React });
afterEach(cleanup);

describe("PaymentMarks", () => {
  it("lists the five confirmed payment methods without interaction", () => {
    const { container } = render(<PaymentMarks />);
    const group = screen.getByRole("group", { name: "Accepted payments" });

    expect(group).toHaveTextContent("Visa, Mastercard, American Express, PayPal, and Apple Pay");
    expect(within(group).queryAllByRole("link")).toHaveLength(0);
    expect(within(group).queryAllByRole("button")).toHaveLength(0);
    expect(group).not.toHaveAttribute("tabindex");
    expect(container.querySelectorAll("svg")).toHaveLength(5);
    for (const mark of container.querySelectorAll("svg")) {
      expect(mark).toHaveAttribute("aria-hidden", "true");
    }
  });
});
