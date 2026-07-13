import { cleanup, render, screen, within } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Home from "@/app/page";
import AboutPage from "@/app/about/page";
import { metadata } from "@/app/layout";
import FAQPage from "@/app/faq/page";
import AccountPage from "@/app/account/page";
import ForgotPasswordPage from "@/app/forgot-password/page";
import PrivacyChoicesPage from "@/app/privacy-choices/page";
import ContactPage from "@/app/contact/page";
import RegisterPage from "@/app/register/page";
import AccessibilityPage from "@/app/accessibility/page";
import CartPage from "@/app/cart/page";
import PolicyPage from "@/app/policies/[policy]/page";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { CartDrawer } from "@/components/cart-drawer";
import { CheckoutForm } from "@/components/checkout-form";
import { ProductDetail } from "@/components/product-detail";
import { ShopGrid } from "@/components/shop-grid";
import { catalog } from "./catalog";
import { assertEnglishVisitorCopy } from "./english-copy";
import { useCartStore } from "@/store/cart-store";

vi.mock("next/font/google", () => ({
  Cormorant_Garamond: () => ({ variable: "--font-display" }),
  Manrope: () => ({ variable: "--font-sans" }),
}));

vi.mock("@/components/reveal", async () => {
  const { createElement } = await import("react");
  return {
    Reveal: ({ children, className }: { children: React.ReactNode; className?: string }) => createElement("div", { className }, children),
  };
});

class TestIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

Object.assign(globalThis, { React, IntersectionObserver: TestIntersectionObserver });
afterEach(cleanup);

const forbidden = /demo|pre-launch|pending license|usage permission|placeholder|future service|original product(?: page)?|best sellers|most-loved|proposed (?:launch )?policy|legal (?:and operational )?approval/i;
const unsupportedClaims = /thoughtful kits and quality materials|use quality materials and clear guidance|screen-free hobbies and a more intentional way of life/i;

describe("visitor copy", () => {
  it("keeps representative commerce, help, and policy surfaces English-only", async () => {
    const baseVariant = catalog[0].variants[0];
    const meaningfulProduct = {
      ...catalog[0],
      variants: [{ ...baseVariant, id: "english-option", title: "Ocean blue", selectedOptions: { Color: "Ocean blue" } }],
    };
    useCartStore.setState({
      lines: [{
        variantId: "english-option",
        sku: baseVariant.sku,
        productHandle: meaningfulProduct.handle,
        title: meaningfulProduct.title,
        variantTitle: "Ocean blue",
        price: baseVariant.price.amount,
        currencyCode: baseVariant.price.currencyCode,
        image: meaningfulProduct.image,
        quantity: 1,
      }],
      open: true,
      message: null,
    });
    const policies = await Promise.all(["privacy", "terms", "shipping", "refund"].map((policy) =>
      PolicyPage({ params: Promise.resolve({ policy }) }),
    ));
    const { container } = render(React.createElement(
      React.Fragment,
      null,
      React.createElement(Header),
      React.createElement(Footer),
      React.createElement(ProductDetail, { product: meaningfulProduct }),
      React.createElement(CartDrawer),
      React.createElement(CheckoutForm),
      React.createElement(FAQPage),
      React.createElement(ContactPage),
      React.createElement(AccessibilityPage),
      ...policies,
    ));

    const visitorValues = [
      container.textContent ?? "",
      ...Array.from(container.querySelectorAll("[aria-label], [alt], [title], [placeholder]"), (node) =>
        ["aria-label", "alt", "title", "placeholder"].map((attribute) => node.getAttribute(attribute) ?? "").join(" ")),
      JSON.stringify(metadata),
    ];
    visitorValues.forEach(assertEnglishVisitorCopy);
  });

  it("uses LEANGEL VONIX branding and omits the old public brand", () => {
    const { container } = render(React.createElement(React.Fragment, null, React.createElement(Header), React.createElement(Footer)));
    expect(container).toHaveTextContent("LEANGEL VONIX");
    expect(container.textContent).not.toMatch(/Quiet Nature/i);
    expect(metadata.title).toEqual({
      default: "LEANGEL VONIX | Creative Projects for Adults",
      template: "%s | LEANGEL VONIX",
    });
    expect(JSON.stringify(metadata)).not.toMatch(/QNS/i);
  });

  it("does not render internal or unsupported language on primary visitor surfaces", () => {
    const { container, rerender } = render(React.createElement(Home));
    expect(container.textContent).not.toMatch(forbidden);
    expect(container.textContent).not.toMatch(unsupportedClaims);

    rerender(React.createElement(ShopGrid, { products: catalog }));
    expect(container.textContent).not.toMatch(forbidden);

    rerender(React.createElement(Footer));
    expect(container.textContent).not.toMatch(forbidden);
    expect(container.textContent).not.toMatch(unsupportedClaims);
    expect(container).toHaveTextContent("© 2026 LEANGEL VONIX");
  });

  it("does not expose unfinished global entry points", () => {
    const { rerender } = render(React.createElement(Header));
    expect(screen.queryByRole("link", { name: /account/i })).not.toBeInTheDocument();

    rerender(React.createElement(Footer));
    expect(screen.queryByRole("link", { name: /privacy choices|best sellers|new arrivals/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: /email address/i })).not.toBeInTheDocument();
  });

  it("provides complete footer navigation and only configured contact details", () => {
    const { container } = render(React.createElement(Footer));

    expect(Array.from(container.querySelectorAll("nav h3"), (heading) => heading.textContent)).toEqual([
      "Shop",
      "Customer Care",
      "Legal",
      "Company",
    ]);
    const groups = Array.from(container.querySelectorAll("nav.footer-group"));
    expect(groups.map((group) => ({
      heading: group.querySelector("h3")?.textContent,
      links: Array.from(group.querySelectorAll("a"), (link) => link.textContent),
    }))).toEqual([
      { heading: "Shop", links: ["All Products", "Crochet", "Embroidery", "Painting", "Clay Craft", "Bookbinding"] },
      { heading: "Customer Care", links: ["Contact", "Frequently Asked Questions", "Shipping Policy", "Returns and Refunds", "Accessibility Statement"] },
      { heading: "Legal", links: ["Privacy Policy", "Terms of Use"] },
      { heading: "Company", links: ["About LEANGEL VONIX", "654-654-9889"] },
    ]);
    const legal = screen.getByRole("navigation", { name: "Legal" });
    expect(within(legal).getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/policies/privacy");
    expect(within(legal).getByRole("link", { name: "Terms of Use" })).toHaveAttribute("href", "/policies/terms");
    const company = screen.getByRole("navigation", { name: "Company" });
    expect(within(company).queryByRole("link", { name: /privacy policy|terms of use/i })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "654-654-9889" })).toHaveAttribute("href", "tel:+16546549889");
    expect(within(company).getByText("LEANGEL VONIX INC")).toBeInTheDocument();
    expect(within(company).getByText("909 Nocturne Dr, Salt Lake City, UT 84116, United States")).toBeInTheDocument();
    expect(within(company).getByText("Serving the United States.")).toBeInTheDocument();
    expect(container.querySelectorAll(".footer-group")).toHaveLength(4);
    expect(screen.queryByText(/email|support hours/i)).not.toBeInTheDocument();
  });

  it("lists the complete phone-only Contact topics and caller preparation", () => {
    const { container } = render(React.createElement(ContactPage));
    expect(Array.from(container.querySelectorAll(".contact-topics li"), (item) => item.textContent)).toEqual([
      "Product questions",
      "Order questions",
      "Return requests",
      "Damaged, defective, or incorrect items",
      "Privacy requests",
      "Accessibility feedback",
    ]);
    expect(container).toHaveTextContent(/have relevant order or product details available/i);
    expect(container.textContent).not.toMatch(/email|form|hours|response time|written/i);
  });

  it("describes accessibility support without overclaiming", () => {
    const { container } = render(React.createElement(AccessibilityPage));
    for (const requirement of [/zoom/i, /reflow/i, /error feedback/i, /alternative text|alt text/i, /device.*browser/i]) {
      expect(container.textContent).toMatch(requirement);
    }
    expect(container.textContent).not.toMatch(/certified|guaranteed response|within \d+ (?:hours|days)/i);
  });

  it.each([
    ["contact", React.createElement(ContactPage)],
    ["about", React.createElement(AboutPage)],
  ])("shows verified merchant facts without unset fields on the %s page", (_name, page) => {
    const { container } = render(page);

    expect(container).toHaveTextContent("LEANGEL VONIX INC");
    expect(container).toHaveTextContent("909 Nocturne Dr, Salt Lake City, UT 84116, United States");
    expect(screen.getByRole("link", { name: "654-654-9889" })).toHaveAttribute("href", "tel:+16546549889");
    expect(container).toHaveTextContent("United States");
    expect(container.querySelector("form")).not.toBeInTheDocument();
    expect(container.textContent).not.toMatch(/email|support hours/i);
  });

  it.each([
    ["account", React.createElement(AccountPage)],
    ["password reset", React.createElement(ForgotPasswordPage)],
    ["privacy controls", React.createElement(PrivacyChoicesPage)],
    ["contact", React.createElement(ContactPage)],
    ["registration", React.createElement(RegisterPage)],
    ["FAQ", React.createElement(FAQPage)],
    ["accessibility", React.createElement(AccessibilityPage)],
    ["cart", React.createElement(CartPage)],
    ["about", React.createElement(AboutPage)],
  ])("keeps the directly accessible %s surface neutral and non-interactive", (_name, page) => {
    const { container } = render(page);
    expect(container.textContent).not.toMatch(forbidden);
    expect(container.querySelector("form")).not.toBeInTheDocument();
    expect(container.textContent).not.toMatch(/before launch|backend|taxes calculated/i);
    expect(container.textContent).not.toMatch(/Quiet Nature/i);
  });

  it("describes only filters supported by the current collection", () => {
    const { container } = render(React.createElement(FAQPage));
    expect(container).toHaveTextContent(/category, skill level, price, currency, and search filters/i);
    expect(container.textContent).not.toMatch(/project time|material filters/i);
  });

  it.each(["privacy", "terms", "shipping", "refund"])("keeps the %s policy informational", async (policy) => {
    const page = await PolicyPage({ params: Promise.resolve({ policy }) });
    const { container } = render(page);
    expect(container.textContent).not.toMatch(forbidden);
    expect(container.textContent).not.toMatch(/processing time|return(?:ed)? within 30 days|insert the|before launch|when connected|live (?:site|service|policy|checkout|order)/i);
    expect(container.textContent).not.toMatch(/Quiet Nature/i);
  });

  it.each([
    ["privacy", "Privacy Policy"],
    ["terms", "Terms of Use"],
    ["shipping", "Shipping Policy"],
    ["refund", "Returns and Refunds"],
  ])("renders the complete %s policy", async (policy, heading) => {
    const page = await PolicyPage({ params: Promise.resolve({ policy }) });
    const { container } = render(page);

    expect(screen.getByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
    expect(container).toHaveTextContent("Effective July 13, 2026");
    expect(container).toHaveTextContent("LEANGEL VONIX INC");
    expect(container).toHaveTextContent("909 Nocturne Dr, Salt Lake City, UT 84116, United States");
    expect(screen.getByRole("link", { name: "654-654-9889" })).toHaveAttribute("href", "tel:+16546549889");
    assertEnglishVisitorCopy(container.textContent ?? "");
  });

  it.each([
    ["FAQ", React.createElement(FAQPage), "Frequently asked questions"],
    ["accessibility", React.createElement(AccessibilityPage), "Accessibility statement"],
  ])("renders complete %s customer information", (_name, page, heading) => {
    const { container } = render(page);
    expect(screen.getByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
    expect(container).toHaveTextContent("909 Nocturne Dr, Salt Lake City, UT 84116, United States");
    expect(screen.getByRole("link", { name: "654-654-9889" })).toHaveAttribute("href", "tel:+16546549889");
    assertEnglishVisitorCopy(container.textContent ?? "");
  });
});
