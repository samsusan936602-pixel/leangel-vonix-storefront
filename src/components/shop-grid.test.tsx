import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { catalog } from "@/lib/catalog";
import { ShopGrid } from "./shop-grid";

vi.mock("./product-card", () => ({
  ProductCard: ({ product }: { product: { title: string } }) => <article>{product.title}</article>,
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

  it("updates results, chips, and the URL", () => {
    render(<ShopGrid products={catalog} />);
    fireEvent.click(screen.getByRole("button", { name: /^filters/i }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Bookbinding" }));
    expect(screen.getByRole("button", { name: "Remove Bookbinding filter" })).toBeInTheDocument();
    expect(window.location.search).toBe("?category=bookbinding");
    expect(screen.queryByText("Soft Sage Coasters Kit")).not.toBeInTheDocument();
  });

  it("clears all filters from the empty state", () => {
    render(<ShopGrid products={catalog} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Search this collection" }), {
      target: { value: "no-product-has-this-name" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Clear all filters" }));
    expect(window.location.search).toBe("");
    expect(screen.getByText("100 thoughtfully curated kits")).toBeInTheDocument();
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
