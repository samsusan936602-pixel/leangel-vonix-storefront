import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ProductMediaViewer } from "./product-media-viewer";

afterEach(() => {
  cleanup();
  document.body.style.overflow = "";
});

describe("ProductMediaViewer", () => {
  const props = {
    src: "/images/products/canonical.jpg",
    alt: "Canonical product image",
    width: 1200,
    height: 1800,
    priority: true,
  };

  it("renders only the supplied canonical image and enlargement trigger", () => {
    render(<ProductMediaViewer {...props} />);

    const image = screen.getByRole("img", { name: props.alt });
    expect(decodeURIComponent(image.getAttribute("src") ?? "")).toContain(props.src);
    expect(image).toHaveAttribute("width", "1200");
    expect(image).toHaveAttribute("height", "1800");
    expect(screen.getAllByRole("button", { name: "View larger image" })).toHaveLength(1);
    expect(screen.queryByText(/thumbnail|gallery/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /add to cart|buy/i })).not.toBeInTheDocument();
  });

  it("opens an accessible dialog that reuses the exact canonical image", () => {
    render(<ProductMediaViewer {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "View larger image" }));

    expect(screen.getByRole("dialog", { name: "Larger product image" })).toBeInTheDocument();
    const images = screen.getAllByRole("img", { name: props.alt });
    expect(images).toHaveLength(2);
    expect(images[1]).toHaveAttribute("src", images[0].getAttribute("src"));
    expect(decodeURIComponent(images[1].getAttribute("src") ?? "")).toContain(props.src);
    expect(images[1]).toHaveAttribute("width", "1200");
    expect(images[1]).toHaveAttribute("height", "1800");
  });

  it("closes by button, Escape, and backdrop", () => {
    const { container } = render(<ProductMediaViewer {...props} />);
    const trigger = screen.getByRole("button", { name: "View larger image" });

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Close larger product image" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(trigger);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(trigger);
    fireEvent.click(container.querySelector(".product-media-backdrop")!);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("moves focus into the dialog, traps Tab, and restores trigger focus", () => {
    render(<ProductMediaViewer {...props} />);
    const trigger = screen.getByRole("button", { name: "View larger image" });
    trigger.focus();
    fireEvent.click(trigger);

    const close = screen.getByRole("button", { name: "Close larger product image" });
    expect(close).toHaveFocus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(close).toHaveFocus();
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(close).toHaveFocus();

    fireEvent.click(close);
    expect(trigger).toHaveFocus();
  });

  it("locks document scrolling only while open", () => {
    render(<ProductMediaViewer {...props} />);
    document.body.style.overflow = "clip";
    const trigger = screen.getByRole("button", { name: "View larger image" });

    fireEvent.click(trigger);
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(document.body.style.overflow).toBe("clip");
  });
});
