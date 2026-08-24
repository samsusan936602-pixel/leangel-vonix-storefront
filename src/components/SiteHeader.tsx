"use client";

import Link from "next/link";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { categories, categoryToSlug, products } from "@/lib/catalog";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useStorefront } from "./StorefrontProvider";

export function SiteHeader() {
  const { count, setCartOpen, lastAddedLineId } = useStorefront();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchTriggerRef = useRef<HTMLButtonElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products
      .filter((product) =>
        [product.brand, product.name, product.category, product.tagline, product.description].join(" ").toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [query]);

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery("");
    searchTriggerRef.current?.focus();
  };

  useLayoutEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  return (
    <>
      <header className="site-header">
        <Link href="/" className="brand-mark" aria-label="LEANGEL VONIX home">
          <span>L</span>
          <strong>LEANGEL VONIX</strong>
        </Link>
        <nav className="desktop-nav" aria-label="Primary navigation">
          {categories.slice(0, 5).map((category) => (
            <Link href={`/categories/${categoryToSlug(category)}`} key={category}>
              {category}
            </Link>
          ))}
          <Link href="/policies">Policies</Link>
        </nav>
        <div className="header-actions">
          <button ref={searchTriggerRef} className="icon-button" type="button" aria-label="Search products" onClick={() => setSearchOpen(true)}>
            <Search size={20} aria-hidden="true" />
          </button>
          <Link href="/account" className="icon-button" aria-label="Customer account">
            <User size={20} aria-hidden="true" />
          </Link>
          <button className="cart-button" type="button" onClick={() => setCartOpen(true)} data-pulse={lastAddedLineId ? "true" : "false"}>
            <ShoppingBag size={19} aria-hidden="true" />
            <span>{count}</span>
          </button>
          <button ref={mobileTriggerRef} className="icon-button mobile-menu-button" type="button" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
            <Menu size={21} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div
        className={`mobile-menu ${mobileOpen ? "mobile-menu--open" : ""}`}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setMobileOpen(false);
            mobileTriggerRef.current?.focus();
          }
        }}
      >
        <div className="mobile-menu__bar">
          <span>LEANGEL VONIX</span>
          <button className="icon-button" type="button" aria-label="Close menu" onClick={() => setMobileOpen(false)}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {categories.map((category) => (
          <Link href={`/categories/${categoryToSlug(category)}`} key={category} onClick={() => setMobileOpen(false)}>
            {category}
          </Link>
        ))}
        <Link href="/policies" onClick={() => setMobileOpen(false)}>
          Policies
        </Link>
        <Link href="/account" onClick={() => setMobileOpen(false)}>
          Account
        </Link>
      </div>

      <div
        className={`search-panel ${searchOpen ? "search-panel--open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Search products"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            closeSearch();
          }
        }}
      >
        <div className="search-panel__box">
          <div className="search-panel__header">
            <label htmlFor="site-search">Search LEANGEL VONIX</label>
            <button className="icon-button" type="button" aria-label="Close search" onClick={closeSearch}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <input
            ref={searchInputRef}
            id="site-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try paddle, kit, bag, grip"
            autoComplete="off"
          />
          <div className="search-results">
            {results.map((product) => (
              <Link href={`/products/${product.slug}`} key={product.id} onClick={() => setSearchOpen(false)}>
                <span>{product.name}</span>
                <small>{product.brand} · {product.category}</small>
              </Link>
            ))}
            {results.length === 0 ? <p>No products match that search. Try paddle or kit.</p> : null}
          </div>
        </div>
      </div>
    </>
  );
}
