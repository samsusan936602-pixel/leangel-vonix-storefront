import React from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { catalog } from "@/lib/catalog";
import { getActivePurchasableVariant } from "@/lib/catalog-public";
import { useCartStore } from "@/store/cart-store";
import { RelatedProducts } from "./related-products";

afterEach(cleanup);

describe("RelatedProducts", () => {
  const crochet = catalog.filter((product) => product.category === "crochet");
  const available = crochet.filter((product) => getActivePurchasableVariant(product)).slice(0, 3);
  const unavailable = crochet.find((product) => !getActivePurchasableVariant(product))!;
  const products = [...available, unavailable];

  it("renders four existing product cards with canonical links and truthful availability", () => {
    render(<RelatedProducts categoryLabel="Crochet" products={products} />);

    expect(screen.getByRole("heading", { name: "More in Crochet" })).toBeInTheDocument();
    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(4);
    cards.forEach((card, index) => {
      const links = within(card).getAllByRole("link");
      expect(links.every((link) => link.getAttribute("href") === `/products/${products[index].handle}`)).toBe(true);
    });
    expect(within(cards[3]).getByText("Currently unavailable")).toBeInTheDocument();
    expect(within(cards[3]).queryByRole("button", { name: "Quick add" })).not.toBeInTheDocument();
  });

  it("delegates canonical price, SKU, and cart behavior to ProductCard", () => {
    useCartStore.setState({ lines: [], open: false, message: null });
    render(<RelatedProducts categoryLabel="Crochet" products={products} />);
    const first = screen.getAllByRole("article")[0];
    const variant = getActivePurchasableVariant(products[0])!;

    fireEvent.click(within(first).getByRole("button", { name: "Quick add" }));
    expect(useCartStore.getState().lines[0]).toMatchObject({
      productHandle: products[0].handle,
      variantId: variant.id,
      sku: variant.sku,
      price: variant.price.amount,
      currencyCode: variant.price.currencyCode,
    });
  });

  it("makes no recommendation, popularity, rating, stock, sale, or personalization claim", () => {
    const { container } = render(<RelatedProducts categoryLabel="Crochet" products={products} />);

    expect(container.textContent).not.toMatch(/recommended for you|popular|rating|stars?|stock|sale|personalized?/i);
  });
});
