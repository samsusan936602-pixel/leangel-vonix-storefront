"use client";

import Link from "next/link";
import { List, MagnifyingGlass, ShoppingBag, UserCircle, X } from "@phosphor-icons/react";
import { useState } from "react";
import { useCartStore } from "@/store/cart-store";
import { CartDrawer } from "./cart-drawer";
import { merchant } from "@/config/merchant";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const lines = useCartStore((state) => state.lines);
  const setCartOpen = useCartStore((state) => state.setOpen);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);

  return <>
    <a href="#main" className="skip-link">Skip to content</a>
    <header className="site-header">
      <Link href="/" className="brand" aria-label={`${merchant.brandName} home`}>
        <span>{merchant.brandName}</span>
      </Link>
      <nav className={menuOpen ? "nav nav-open" : "nav"} aria-label="Main navigation">
        <button className="mobile-close" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={24}/></button>
        <Link href="/shop">KITS</Link><Link href="/shop">CRAFTS</Link><Link href="/shop?level=beginner">FOR BEGINNERS</Link><Link href="/guides">GUIDES</Link><Link href="/about">ABOUT</Link>
      </nav>
      <div className="header-actions">
        <Link href="/search" aria-label="Search"><MagnifyingGlass size={22}/></Link>
        <Link href="/account" aria-label="Account"><UserCircle size={23}/></Link>
        <button id="cart-trigger" onClick={() => setCartOpen(true)} aria-label={`Cart with ${count} items`}><ShoppingBag size={23}/>{count > 0 && <span>{count}</span>}</button>
        <button className="menu-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><List size={25}/></button>
      </div>
    </header>
    <CartDrawer />
  </>;
}
