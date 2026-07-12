import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { catalog } from "@/lib/catalog";
import { ProductCard } from "./product-card";
import { ProductDetail } from "./product-detail";

afterEach(cleanup);

describe("sourced product presentation", () => {
  const unreviewed = { ...catalog[0], rating: 0, reviewCount: 0 };

  it("does not present unverified ratings as customer reviews", () => {
    render(<ProductCard product={unreviewed} />);
    expect(screen.queryByText("(0)")).not.toBeInTheDocument();
  });

  it("does not show demo photography or invented fulfillment copy", () => {
    render(<ProductDetail product={unreviewed} />);
    expect(screen.queryByText(/generated demo photography/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/demo reviews/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/free u\.s\. shipping/i)).not.toBeInTheDocument();
  });
});
