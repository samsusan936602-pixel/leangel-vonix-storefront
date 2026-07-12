"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus } from "@phosphor-icons/react";
import { cartCurrency, cartSubtotal } from "@/lib/cart";
import { useCartStore } from "@/store/cart-store";

export default function CartPage() {
  const { lines, removeLine, updateQuantity } = useCartStore();
  const currency = cartCurrency(lines);
  const formatter = new Intl.NumberFormat(undefined, { style: "currency", currency: currency ?? "USD" });
  const subtotal = cartSubtotal(lines);

  return <div className="standard-page cart-page">
    <p className="eyebrow">YOUR CREATIVE PLANS</p><h1>Your cart</h1>
    {!lines.length ? <div className="no-results"><h2>Make room for something new</h2><p>Your cart is empty.</p><Link href="/shop" className="button">Explore kits</Link></div> :
      <div className="cart-layout"><div>{lines.map((line) => <div className="cart-page-line" key={line.variantId}>
        <Image src={line.image} alt="" width={160} height={160}/><div><h2>{line.title}</h2><p>{line.variantTitle}</p>
          <div className="line-controls"><button aria-label={`Decrease quantity of ${line.title}`} onClick={() => updateQuantity(line.variantId, line.quantity - 1)}><Minus/></button><span>{line.quantity}</span><button aria-label={`Increase quantity of ${line.title}`} onClick={() => updateQuantity(line.variantId, line.quantity + 1)}><Plus/></button></div>
          <button onClick={() => removeLine(line.variantId)}>Remove</button>
        </div><strong>{formatter.format(line.price * line.quantity)}</strong></div>)}</div>
        <aside className="order-card"><h2>Order summary</h2><div><span>Subtotal</span><strong>{formatter.format(subtotal)}</strong></div><div><span>Shipping</span><span>Calculated next</span></div><p>Taxes are an estimate until a live commerce backend is connected.</p><Link href="/checkout" className="button button-full">Checkout</Link></aside>
      </div>}
  </div>;
}
