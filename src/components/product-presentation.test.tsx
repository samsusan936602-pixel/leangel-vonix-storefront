import React from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { catalog } from "@/lib/catalog";
import { ProductCard } from "./product-card";
import { ProductDetail } from "./product-detail";
import { useCartStore } from "@/store/cart-store";

afterEach(cleanup);

describe("visitor-safe product presentation", () => {
  it("renders the editorial heading before a canonical workshop purchase ledger", () => {
    const product = {
      ...catalog[0],
      tagline: "A verified source-backed description.",
      materials: undefined,
      includes: undefined,
    };

    const { container } = render(<ProductDetail product={product} />);
    const headingBand = container.querySelector<HTMLElement>(".product-heading-band");
    const workshop = container.querySelector<HTMLElement>(".product-workshop");
    const ledger = container.querySelector<HTMLElement>(".product-ledger");

    expect(headingBand).toBeInTheDocument();
    expect(workshop).toBeInTheDocument();
    expect(ledger).toBeInTheDocument();
    expect(headingBand?.compareDocumentPosition(workshop!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(within(headingBand!).getByRole("heading", { level: 1, name: product.title })).toBeInTheDocument();
    expect(within(ledger!).getByText("Product reference")).toBeInTheDocument();
    expect(within(ledger!).getByText("A verified source-backed description.")).toBeInTheDocument();

    const service = screen.getByRole("group", { name: "Shipping and returns" });
    expect(within(service).getByText("United States service")).toBeInTheDocument();
    expect(within(service).getByText("Return requests within 7 calendar days after delivery")).toBeInTheDocument();
    expect(within(service).getByRole("link", { name: "Shipping Policy" })).toHaveAttribute("href", "/policies/shipping");
    expect(within(service).getByRole("link", { name: "Returns and Refunds" })).toHaveAttribute("href", "/policies/refund");
    expect(screen.queryByText(/need help/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/product details/i)).not.toBeInTheDocument();
  });

  it("renders only verified populated facts and disclosures", () => {
    const product = {
      ...catalog[0],
      skillLevel: "beginner" as const,
      projectHours: "2 hours",
      includes: ["Verified pattern"],
      materials: ["Verified thread"],
    };

    render(<ProductDetail product={product} />);

    expect(screen.getByText("Skill level")).toBeInTheDocument();
    expect(screen.getByText("2 hours")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Included" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Materials" })).toBeInTheDocument();
    expect(screen.getByText("Verified pattern")).toBeInTheDocument();
    expect(screen.getByText("Verified thread")).toBeInTheDocument();
    expect(screen.queryByText(/review|rating|stock count|guarantee/i)).not.toBeInTheDocument();
  });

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
    expect(screen.getAllByText("Currently unavailable").length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: /add to cart|unavailable/i })).not.toBeInTheDocument();
  });

  it("renders products with no variants as unavailable without throwing", () => {
    const product = { ...catalog[0], variants: [] };
    const { rerender } = render(<ProductCard product={product} />);
    expect(screen.getByText("Currently unavailable")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /quick add/i })).not.toBeInTheDocument();

    rerender(<ProductDetail product={product} />);
    expect(screen.getAllByText("Currently unavailable").length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: /add to cart|unavailable/i })).not.toBeInTheDocument();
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
    expect(screen.getByText("Currently unavailable")).toBeInTheDocument();

    rerender(<ProductDetail product={invalidPrice} />);
    expect(screen.getAllByText("Currently unavailable").length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: /add to cart|unavailable/i })).not.toBeInTheDocument();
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

  it("card shows a canonical unavailable price without exposing Quick add", () => {
    const unavailable = {
      ...catalog[0].variants[0],
      availableForSale: false,
      price: { amount: 42, currencyCode: "USD" },
    };
    render(<ProductCard
      product={{ ...catalog[0], availability: "unavailable", variants: [unavailable] }}
      variant={unavailable}
    />);
    expect(screen.getByText("$42.00")).toBeInTheDocument();
    expect(screen.getByText("Currently unavailable")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /quick add/i })).not.toBeInTheDocument();
  });

  it("card presents a canonical zero amount as Free", () => {
    const free = {
      ...catalog[0].variants[0],
      id: "free-card",
      sku: "FREE-CARD-SKU",
      price: { amount: 0, currencyCode: "USD" },
      availableForSale: true,
    };
    const product = { ...catalog[0], availability: "available" as const, variants: [free] };
    render(<ProductCard product={product} variant={free} />);
    expect(screen.getByText("Free")).toBeInTheDocument();
    expect(screen.queryByText("$0.00")).not.toBeInTheDocument();
    expect(screen.getByText("Available")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /quick add/i })).toBeEnabled();
  });

  it("card rejects product-level unavailability even when the variant flag is true", () => {
    const variant = { ...catalog[0].variants[0], availableForSale: true };
    const product = { ...catalog[0], availability: "unavailable" as const, variants: [variant] };
    render(<ProductCard product={product} variant={variant} />);
    expect(screen.getByText("Currently unavailable")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /quick add/i })).not.toBeInTheDocument();
  });

  it("detail shows verified unavailable context without a disabled purchase button", () => {
    const unavailable = {
      ...catalog[0].variants[0],
      id: "unavailable-detail",
      sku: "UNAVAILABLE-DETAIL-SKU",
      price: { amount: 42, currencyCode: "USD" },
      availableForSale: false,
    };
    const product = { ...catalog[0], availability: "unavailable" as const, variants: [unavailable] };
    render(<ProductDetail product={product} />);

    expect(screen.getByText("$42.00")).toBeInTheDocument();
    expect(screen.getAllByText("Currently unavailable").length).toBeGreaterThan(0);
    expect(screen.getByText("Product reference")).toBeInTheDocument();
    expect(screen.getByText("UNAVAILABLE-DETAIL-SKU")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /add to cart|unavailable/i })).not.toBeInTheDocument();
  });

  it("detail adds the exact canonical zero-amount variant", () => {
    const free = {
      ...catalog[0].variants[0],
      id: "free-detail",
      sku: "FREE-DETAIL-SKU",
      price: { amount: 0, currencyCode: "USD" },
      availableForSale: true,
    };
    const product = { ...catalog[0], availability: "available" as const, variants: [free] };
    useCartStore.setState({ lines: [], open: false, message: null });
    render(<ProductDetail product={product} />);

    expect(screen.getByText("Free")).toBeInTheDocument();
    expect(screen.queryByText("$0.00")).not.toBeInTheDocument();
    expect(screen.getByText("Available")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add to cart · Free" }));
    expect(useCartStore.getState().lines[0]).toMatchObject({
      variantId: "free-detail",
      sku: "FREE-DETAIL-SKU",
      price: 0,
      currencyCode: "USD",
    });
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
    expect(screen.getByText("Product reference")).toBeInTheDocument();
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
    expect(screen.getByText("Product reference")).toBeInTheDocument();
    expect(screen.getByText("SMALL-SKU")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Large" }));
    expect(screen.getByText("LARGE-SKU")).toBeInTheDocument();
    expect(screen.queryByText("SMALL-SKU")).not.toBeInTheDocument();
  });

  it("opens one canonical image viewer without changing commerce state", () => {
    const base = catalog[0].variants[0];
    const product = { ...catalog[0], variants: [
      { ...base, id: "small", sku: "SMALL-SKU", title: "Small", price: { amount: 25, currencyCode: "USD" } },
      { ...base, id: "large", sku: "LARGE-SKU", title: "Large", price: { amount: 48, currencyCode: "USD" } },
    ] };
    useCartStore.setState({ lines: [], open: false, message: null });
    render(<ProductDetail product={product} />);

    fireEvent.click(screen.getByRole("button", { name: "Large" }));
    expect(screen.getAllByRole("button", { name: "View larger image" })).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "View larger image" }));

    expect(screen.getByRole("dialog", { name: "Larger product image" })).toBeInTheDocument();
    expect(screen.getByText("LARGE-SKU")).toBeInTheDocument();
    expect(screen.getByText("$48.00")).toBeInTheDocument();
    expect(screen.getByText("Available")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: /add to cart.*48\.00/i }));
    expect(useCartStore.getState().lines[0]).toMatchObject({
      variantId: "large",
      sku: "LARGE-SKU",
      price: 48,
      currencyCode: "USD",
    });
  });
});
