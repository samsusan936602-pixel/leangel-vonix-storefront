"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, X } from "@phosphor-icons/react";
import { useEffect, useRef } from "react";
import { cartSubtotal } from "@/lib/cart";
import { useCartStore } from "@/store/cart-store";

export function CartDrawer() {
  const { lines, open, message, setOpen, clearMessage, removeLine, updateQuantity } = useCartStore();
  const drawerRef = useRef<HTMLElement>(null);
  const currency = lines[0]?.currencyCode ?? "USD";
  const formatter = new Intl.NumberFormat(undefined, { style: "currency", currency });

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const focusableSelector = 'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';
    const focusable = () => Array.from(drawerRef.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? []);
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLElement>('[aria-label="Close cart"]')?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const elements = focusable();
      if (!elements.length) return;
      const first = elements[0];
      const last = elements.at(-1)!;
      if (!drawerRef.current?.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      document.getElementById("cart-trigger")?.focus();
    };
  }, [open, setOpen]);

  return <>
    {message === "currency-mismatch" && <div className="cart-message" role="alert"><p>Your cart can contain one currency at a time.</p><button onClick={clearMessage}>Dismiss</button></div>}
    <div className={open ? "drawer-shell drawer-visible" : "drawer-shell"} aria-hidden={!open}>
    <button className="drawer-backdrop" onClick={() => setOpen(false)} aria-label="Close cart" tabIndex={open ? 0 : -1}/>
    <aside ref={drawerRef} className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping cart" hidden={!open}>
      <div className="drawer-heading"><div><span className="eyebrow">YOUR CART</span><h2>A little time for you</h2></div><button onClick={() => setOpen(false)} aria-label="Close cart"><X size={24}/></button></div>
      {lines.length === 0 ? <div className="empty-cart"><p>Your cart is ready for a new creative ritual.</p><Link href="/shop" onClick={() => setOpen(false)} className="button">Explore kits</Link></div> : <>
        <div className="drawer-lines">{lines.map((line) => <div className="drawer-line" key={line.variantId}>
          <Image src={line.image} alt="" width={110} height={110}/><div><h3>{line.title}</h3><small>{line.variantTitle}</small><div className="line-controls"><button onClick={() => updateQuantity(line.variantId, line.quantity - 1)} aria-label="Decrease quantity"><Minus/></button><span>{line.quantity}</span><button onClick={() => updateQuantity(line.variantId, line.quantity + 1)} aria-label="Increase quantity"><Plus/></button><strong>{formatter.format(line.price * line.quantity)}</strong></div><button onClick={() => removeLine(line.variantId)}>Remove</button></div>
        </div>)}</div>
        <div className="drawer-summary"><div><span>Subtotal</span><strong>{formatter.format(cartSubtotal(lines))}</strong></div><p>Delivery details are shown during checkout.</p><Link href="/checkout" onClick={() => setOpen(false)} className="button button-full">Continue to checkout</Link><Link href="/cart" onClick={() => setOpen(false)} className="text-link">View cart</Link></div>
      </>}
    </aside>
  </div></>;
}
