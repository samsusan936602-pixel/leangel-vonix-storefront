import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { catalog } from "@/lib/catalog";
import { ProductCard } from "./product-card";
import { ProductDetail } from "./product-detail";
import { useCartStore } from "@/store/cart-store";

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

  it("uses a later purchasable variant and lets detail select valid variants", () => {
    const base = catalog[0].variants[0];
    const product = { ...catalog[0], variants: [
      { ...base, id: "sold-out", title: "Sold out", availableForSale: false, price: { amount: 10, currencyCode: "USD" } },
      { ...base, id: "sage", title: "Sage", availableForSale: true, price: { amount: 25, currencyCode: "USD" } },
      { ...base, id: "moss", title: "Moss", availableForSale: true, price: { amount: 30, currencyCode: "USD" } },
    ] };
    const { rerender } = render(<ProductCard product={product} />);
    expect(screen.getByText("$25.00")).toBeInTheDocument();
    rerender(<ProductDetail product={product} />);
    fireEvent.click(screen.getByRole("button", { name: "Moss" }));
    expect(screen.getByRole("button", { name: /add to cart.*30\.00/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /add to cart/i }));
    expect(useCartStore.getState().lines[0].variantId).toBe("moss");
  });

  it("card displays and adds exactly the resolved currency variant", () => {
    const base = catalog[0].variants[0];
    const aud = { ...base, id: "aud-card", price: { amount: 10, currencyCode: "AUD" } };
    const usd = { ...base, id: "usd-card", price: { amount: 25, currencyCode: "USD" } };
    const product = { ...catalog[0], variants: [aud, usd] };
    useCartStore.setState({ lines: [], open: false, message: null });
    render(<ProductCard product={product} variant={usd} />);
    expect(screen.getByText("$25.00")).toBeInTheDocument();
    expect(screen.queryByText(/A\$10\.00/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /quick add/i }));
    expect(useCartStore.getState().lines[0]).toMatchObject({ variantId: "usd-card", currencyCode: "USD", price: 25 });
  });

  it("card keeps a valid unavailable currency variant visible without price or Quick add", () => {
    const unavailable = { ...catalog[0].variants[0], availableForSale: false };
    render(<ProductCard product={{ ...catalog[0], variants: [unavailable] }} variant={unavailable} />);
    expect(screen.getByText("Unavailable")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /quick add/i })).not.toBeInTheDocument();
  });

  it("selects a verified complete variant and keeps unavailable combinations visible", () => {
    const base = catalog[0].variants[0];
    const product = { ...catalog[0], variants: [
      { ...base, id: "small-sage", sku: "SMALL-SAGE-SKU", title: "Default", selectedOptions: { Size: "Small", Color: "Sage" }, availableForSale: true },
      { ...base, id: "large-sage", sku: "LARGE-SAGE-SKU", title: "Default", selectedOptions: { Size: "Large", Color: "Sage" }, price: { amount: 48, currencyCode: "USD" }, availableForSale: true },
      { ...base, id: "small-clay", sku: "SMALL-CLAY-SKU", title: "Default", selectedOptions: { Size: "Small", Color: "Clay" }, availableForSale: false },
    ] };
    useCartStore.setState({ lines: [], open: false, message: null });

    render(<ProductDetail product={product} />);
    expect(screen.getByRole("group", { name: "Options" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /small \/ clay/i })).toBeDisabled();
    expect(screen.getByText("SMALL-SAGE-SKU")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /large \/ sage/i }));
    expect(screen.getByText("$48.00")).toBeInTheDocument();
    expect(screen.getByText("LARGE-SAGE-SKU")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /add to cart/i }));
    expect(useCartStore.getState().lines[0]).toEqual({
      variantId: "large-sage",
      sku: "LARGE-SAGE-SKU",
      productHandle: product.handle,
      title: product.title,
      variantTitle: "Default",
      price: 48,
      currencyCode: "USD",
      image: product.image,
      quantity: 1,
    });
  });

  it("does not show an options selector for a single Default variant", () => {
    const product = { ...catalog[0], variants: [{
      ...catalog[0].variants[0],
      title: "Default",
      selectedOptions: {},
    }] };

    render(<ProductDetail product={product} />);
    expect(screen.queryByRole("group", { name: "Options" })).not.toBeInTheDocument();
  });

  it("shows the selected canonical SKU and updates it with the variant", () => {
    const base = catalog[0].variants[0];
    const product = { ...catalog[0], variants: [
      { ...base, id: "small", sku: "SMALL-SKU", title: "Small" },
      { ...base, id: "large", sku: "LARGE-SKU", title: "Large" },
    ] };

    render(<ProductDetail product={product} />);
    expect(screen.getByText("SMALL-SKU")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Large" }));
    expect(screen.getByText("LARGE-SKU")).toBeInTheDocument();
    expect(screen.queryByText("SMALL-SKU")).not.toBeInTheDocument();
  });
});
