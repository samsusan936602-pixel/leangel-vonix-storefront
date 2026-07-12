import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { catalog } from "@/lib/catalog";
import { ProductCard } from "./product-card";
import { ProductDetail } from "./product-detail";

afterEach(cleanup);

describe("visitor-safe product presentation", () => {
  it("does not expose internal catalog provenance", () => {
    render(<ProductDetail product={catalog[0]} />);
    expect(screen.queryByText(/license|permission|original product|captured|listing/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /original product/i })).not.toBeInTheDocument();
  });

  it("does not allow unavailable products through card or detail controls", () => {
    const unavailable = {
      ...catalog[0],
      availability: "unavailable" as const,
      variants: [{ ...catalog[0].variants[0], availableForSale: false }],
    };
    const { rerender } = render(<ProductCard product={unavailable} />);
    expect(screen.queryByRole("button", { name: /quick add/i })).not.toBeInTheDocument();
    rerender(<ProductDetail product={unavailable} />);
    expect(screen.getByRole("button", { name: /unavailable/i })).toBeDisabled();
  });

  it("renders products with no variants as unavailable without throwing", () => {
    const product = { ...catalog[0], variants: [] };
    const { rerender } = render(<ProductCard product={product} />);
    expect(screen.getByText("Unavailable")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /quick add/i })).not.toBeInTheDocument();

    rerender(<ProductDetail product={product} />);
    expect(screen.getByRole("button", { name: /unavailable/i })).toBeDisabled();
  });

  it("renders invalid currency and price variants as unavailable without throwing", () => {
    const invalidCurrency = {
      ...catalog[0],
      variants: [{ ...catalog[0].variants[0], price: { amount: 10, currencyCode: "INVALID" } }],
    };
    const invalidPrice = {
      ...catalog[0],
      variants: [{ ...catalog[0].variants[0], price: { amount: Number.NaN, currencyCode: "USD" } }],
    };
    const { rerender } = render(<ProductCard product={invalidCurrency} />);
    expect(screen.getByText("Unavailable")).toBeInTheDocument();

    rerender(<ProductDetail product={invalidPrice} />);
    expect(screen.getByRole("button", { name: /unavailable/i })).toBeDisabled();
  });

  it("omits empty facts and non-functional wishlist controls", () => {
    render(<ProductDetail product={{ ...catalog[0], materials: undefined, includes: undefined }} />);
    expect(screen.queryByText("Materials")).not.toBeInTheDocument();
    expect(screen.queryByText("Included")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /wishlist|save/i })).not.toBeInTheDocument();
  });
});
