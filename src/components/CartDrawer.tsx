"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, X } from "lucide-react";
import { estimateCheckout } from "@/lib/commerce-contracts";
import { formatPrice, products } from "@/lib/catalog";
import { TrustBadges } from "./TrustBadges";
import { useStorefront } from "./StorefrontProvider";

export function CartDrawer() {
  const { isCartOpen, setCartOpen, lines, updateQuantity, removeLine, subtotal, lastAddedLineId } = useStorefront();
  const estimate = estimateCheckout(lines, products);

  return (
    <>
      <button
        className={`cart-scrim ${isCartOpen ? "cart-scrim--open" : ""}`}
        aria-label="Close cart"
        type="button"
        onClick={() => setCartOpen(false)}
      />
      <aside
        className={`cart-drawer ${isCartOpen ? "cart-drawer--open" : ""}`}
        aria-label="Cart drawer"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setCartOpen(false);
          }
        }}
      >
        <div className="cart-drawer__header">
          <div>
            <span className="micro">Cart preview</span>
            <h2>Your court bag</h2>
          </div>
          <button className="icon-button" type="button" aria-label="Close cart" onClick={() => setCartOpen(false)}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="cart-drawer__lines">
          {lines.length === 0 ? (
            <div className="empty-state">
              <h3>No gear added yet</h3>
              <p>Start with a paddle or the First Court Kit, then come back here to check the preview total.</p>
              <Link className="button button--lime" href="/categories/paddles" onClick={() => setCartOpen(false)}>
                Shop paddles
              </Link>
            </div>
          ) : (
            lines.map((line) => {
              const product = products.find((item) => item.id === line.productId);
              const variant = product?.variants.find((item) => item.id === line.variantId);
              if (!product || !variant) return null;
              return (
                <div className="cart-line cart-add-feedback" key={line.lineId} data-highlighted={lastAddedLineId === line.lineId ? "true" : "false"}>
                  <div className="cart-line__image">
                    <Image src={product.image} alt="" fill sizes="96px" />
                  </div>
                  <div className="cart-line__content">
                    <div>
                      <strong>{product.name}</strong>
                      <span>{variant.label}</span>
                    </div>
                    <div className="cart-line__controls">
                      <button type="button" aria-label="Decrease quantity" onClick={() => updateQuantity(line.lineId, line.quantity - 1)}>
                        <Minus size={14} aria-hidden="true" />
                      </button>
                      <span>{line.quantity}</span>
                      <button type="button" aria-label="Increase quantity" onClick={() => updateQuantity(line.lineId, line.quantity + 1)}>
                        <Plus size={14} aria-hidden="true" />
                      </button>
                      <button type="button" onClick={() => removeLine(line.lineId)}>
                        Remove
                      </button>
                    </div>
                  </div>
                  <span>{formatPrice(variant.price * line.quantity)}</span>
                </div>
              );
            })
          )}
        </div>

        <div className="cart-drawer__summary">
          <div>
            <span>Subtotal</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>
          <div>
            <span>Standard shipping</span>
            <strong>{estimate.shipping === 0 ? "Free" : formatPrice(estimate.shipping)}</strong>
          </div>
          <p>{estimate.notice}</p>
          <TrustBadges compact />
          <Link className="button button--lime" href="/checkout" onClick={() => setCartOpen(false)}>
            Checkout
          </Link>
        </div>
      </aside>
    </>
  );
}
