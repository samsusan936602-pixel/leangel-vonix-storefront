import { render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import Home from "@/app/page";
import FAQPage from "@/app/faq/page";
import AccountPage from "@/app/account/page";
import ForgotPasswordPage from "@/app/forgot-password/page";
import PrivacyChoicesPage from "@/app/privacy-choices/page";
import PolicyPage from "@/app/policies/[policy]/page";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { ShopGrid } from "@/components/shop-grid";
import { catalog } from "./catalog";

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

const forbidden = /demo|pre-launch|pending license|usage permission|placeholder|future service|original product(?: page)?|best sellers|most-loved|proposed (?:launch )?policy|legal (?:and operational )?approval/i;

describe("visitor copy", () => {
  it("does not render internal or unsupported language on primary visitor surfaces", () => {
    const { container, rerender } = render(React.createElement(Home));
    expect(container.textContent).not.toMatch(forbidden);

    rerender(React.createElement(ShopGrid, { products: catalog }));
    expect(container.textContent).not.toMatch(forbidden);

    rerender(React.createElement(Footer));
    expect(container.textContent).not.toMatch(forbidden);
  });

  it("does not expose unfinished global entry points", () => {
    const { rerender } = render(React.createElement(Header));
    expect(screen.queryByRole("link", { name: /account/i })).not.toBeInTheDocument();

    rerender(React.createElement(Footer));
    expect(screen.queryByRole("link", { name: /privacy choices|best sellers|new arrivals/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: /email address/i })).not.toBeInTheDocument();
  });

  it.each([
    ["account", React.createElement(AccountPage)],
    ["password reset", React.createElement(ForgotPasswordPage)],
    ["privacy controls", React.createElement(PrivacyChoicesPage)],
    ["FAQ", React.createElement(FAQPage)],
  ])("keeps the directly accessible %s surface neutral and non-interactive", (_name, page) => {
    const { container } = render(page);
    expect(container.textContent).not.toMatch(forbidden);
    expect(container.querySelector("form")).not.toBeInTheDocument();
  });

  it.each(["privacy", "terms", "shipping", "refund"])("keeps the %s policy informational", async (policy) => {
    const page = await PolicyPage({ params: Promise.resolve({ policy }) });
    const { container } = render(page);
    expect(container.textContent).not.toMatch(forbidden);
    expect(container.textContent).not.toMatch(/processing time|return(?:ed)? within 30 days|insert the|before launch|when connected|live (?:site|service|policy|checkout|order)/i);
  });
});
