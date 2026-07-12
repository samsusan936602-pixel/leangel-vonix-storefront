"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, X } from "@phosphor-icons/react";
import { cartSubtotal } from "@/lib/cart";
import { useCartStore } from "@/store/cart-store";

export function CartDrawer() {
  const { lines, open, setOpen, updateQuantity } = useCartStore();
  return <div className={open ? "drawer-shell drawer-visible" : "drawer-shell"} aria-hidden={!open}>
    <button className="drawer-backdrop" onClick={() => setOpen(false)} aria-label="Close cart" tabIndex={open ? 0 : -1}/>
    <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div className="drawer-heading"><div><span className="eyebrow">YOUR CART</span><h2>A little time for you</h2></div><button onClick={() => setOpen(false)} aria-label="Close cart"><X size={24}/></button></div>
      {lines.length === 0 ? <div className="empty-cart"><p>Your cart is ready for a new creative ritual.</p><Link href="/shop" onClick={() => setOpen(false)} className="button">Explore kits</Link></div> : <>
        <div className="drawer-lines">{lines.map((line) => <div className="drawer-line" key={line.variantId}>
          <Image src={line.image} alt="" width={110} height={110}/><div><h3>{line.title}</h3><small>{line.variantTitle}</small><div className="line-controls"><button onClick={() => updateQuantity(line.variantId, line.quantity - 1)} aria-label="Decrease quantity"><Minus/></button><span>{line.quantity}</span><button onClick={() => updateQuantity(line.variantId, line.quantity + 1)} aria-label="Increase quantity"><Plus/></button><strong>${(line.price * line.quantity).toFixed(2)}</strong></div></div>
        </div>)}</div>
        <div className="drawer-summary"><div><span>Subtotal</span><strong>${cartSubtotal(lines).toFixed(2)}</strong></div><p>Shipping and taxes calculated at checkout.</p><Link href="/checkout" onClick={() => setOpen(false)} className="button button-full">Continue to checkout</Link><Link href="/cart" onClick={() => setOpen(false)} className="text-link">View cart</Link></div>
      </>}
    </aside>
  </div>;
}
