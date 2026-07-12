import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { catalog } from "@/lib/catalog";
import { ShopGrid } from "./shop-grid";

vi.mock("./product-card", () => ({
  ProductCard: ({ product, variant }: { product: { title: string }; variant?: { id: string; price: { currencyCode: string } } }) => <article data-variant={variant?.id} data-currency={variant?.price.currencyCode}>{product.title}</article>,
}));

describe("ShopGrid catalog filters", () => {
  beforeEach(() => window.history.replaceState({}, "", "/shop"));
  afterEach(cleanup);

  it("restores supported filters from the URL", () => {
    window.history.replaceState({}, "", "/shop?category=bookbinding&level=beginner");
    render(<ShopGrid products={catalog} />);
    expect(screen.getByRole("checkbox", { name: "Bookbinding" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Beginner" })).toBeChecked();
    expect(screen.getByText(/thoughtfully curated kits$/i)).toBeInTheDocument();
  });

  it("shows only data-backed facets and loads products in batches", () => {
    render(<ShopGrid products={catalog} />);
    fireEvent.click(screen.getByRole("button", { name: /^filters/i }));
    expect(screen.queryByText("Project time")).not.toBeInTheDocument();
    expect(screen.queryByText("Material")).not.toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(24);
    fireEvent.click(screen.getByRole("button", { name: /load more/i }));
    expect(screen.getAllByRole("article")).toHaveLength(48);
  });

  it("selects a currency before price filtering", () => {
    render(<ShopGrid products={catalog} />);
    fireEvent.change(screen.getByRole("combobox", { name: /currency/i }), { target: { value: "AUD" } });
    expect(window.location.search).toContain("currency=AUD");
    expect(screen.getByText("3 thoughtfully curated kits")).toBeInTheDocument();
  });

  it("passes the exact active-currency purchasable variant to cards", () => {
    const base = catalog[0].variants[0];
    const product = { ...catalog[0], variants: [
      { ...base, id: "aud", price: { amount: 10, currencyCode: "AUD" } },
      { ...base, id: "bad-usd", availableForSale: false, price: { amount: 1, currencyCode: "USD" } },
      { ...base, id: "usd", price: { amount: 25, currencyCode: "USD" } },
    ] };
    render(<ShopGrid products={[product]} />);
    expect(screen.getByRole("article")).toHaveAttribute("data-variant", "aud");
    window.history.replaceState({}, "", "/shop?currency=USD");
    cleanup(); render(<ShopGrid products={[product]} />);
    expect(screen.getByRole("article")).toHaveAttribute("data-variant", "usd");
  });

  it("shows data-backed facet result counts", () => {
    render(<ShopGrid products={catalog} />);
    fireEvent.click(screen.getByRole("button", { name: /^filters/i }));
    expect(screen.getByRole("checkbox", { name: "Under $40, 63 results" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Price (USD)" })).toBeInTheDocument();
    fireEvent.change(screen.getByRole("combobox", { name: /currency/i }), { target: { value: "AUD" } });
    expect(screen.queryByRole("checkbox", { name: /Under \$40/ })).not.toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "$60+, 2 results" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Price (AUD)" })).toBeInTheDocument();
  });

  it("uses singular result copy for a facet count of one", () => {
    render(<ShopGrid products={catalog} />);
    fireEvent.click(screen.getByRole("button", { name: "Filters" }));
    fireEvent.change(screen.getByRole("combobox", { name: /currency/i }), { target: { value: "AUD" } });

    expect(screen.getByRole("checkbox", { name: "$40–59.99, 1 result" })).toBeInTheDocument();
  });

  it("updates results, chips, and the URL", () => {
    render(<ShopGrid products={catalog} />);
    fireEvent.click(screen.getByRole("button", { name: /^filters/i }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Bookbinding" }));
    expect(screen.getByRole("button", { name: "Remove Bookbinding filter" })).toBeInTheDocument();
    expect(window.location.search).toBe("?currency=USD&category=bookbinding");
    expect(screen.queryByText("Soft Sage Coasters Kit")).not.toBeInTheDocument();
  });

  it("clears all filters from the empty state", () => {
    render(<ShopGrid products={catalog} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Search this collection" }), {
      target: { value: "no-product-has-this-name" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Clear all filters" }));
    expect(window.location.search).toBe("?currency=USD");
    expect(screen.getByText("97 thoughtfully curated kits")).toBeInTheDocument();
  });

  it("closes the mobile filter dialog with Escape and restores trigger focus", () => {
    render(<ShopGrid products={catalog} />);
    const trigger = screen.getByRole("button", { name: "Open mobile filters" });
    trigger.focus();
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "Filter kits" })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.queryByRole("dialog", { name: "Filter kits" })).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("applies mobile filters and closes the dialog", () => {
    render(<ShopGrid products={catalog} />);
    fireEvent.click(screen.getByRole("button", { name: "Open mobile filters" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Bookbinding" }));
    fireEvent.click(screen.getByRole("button", { name: "Show 20 kits" }));

    expect(screen.queryByRole("dialog", { name: "Filter kits" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Open mobile filters" }));
    expect(screen.getByRole("checkbox", { name: "Bookbinding" })).toBeChecked();
  });
});
