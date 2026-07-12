"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Funnel, MagnifyingGlass, X } from "@phosphor-icons/react";
import { ProductCard } from "./product-card";
import {
  countActiveFilters,
  describeActiveFilters,
  emptyCatalogFilterState,
  filterAndSortProducts,
  getAvailableFilterOptions,
  getFacetCounts,
  parseCatalogFilterState,
  serializeCatalogFilterState,
  type CatalogFilterState,
  type CatalogSort,
  type FilterGroupKey,
} from "@/lib/catalog-filters";
import { deriveCatalogFacets, getActivePurchasableVariant, getCatalogCurrencies, getCurrencyVariant } from "@/lib/catalog-public";
import type { Product } from "@/lib/types";

function FilterGroups({
  filters,
  onToggle,
  options,
  counts,
}: {
  filters: CatalogFilterState;
  onToggle: (group: FilterGroupKey, value: string) => void;
  options: ReturnType<typeof getAvailableFilterOptions>;
  counts: ReturnType<typeof getFacetCounts>;
}) {
  const labels: Record<FilterGroupKey, string> = {
    categories: "Category",
    prices: filters.currency ? `Price (${filters.currency})` : "Price",
    levels: "Skill level",
    times: "Project time",
    materials: "Material",
  };

  return (
    <div className="catalog-filter-groups">
      {(Object.keys(options) as FilterGroupKey[]).filter((group) => options[group].length).map((group) => (
        <fieldset key={group}>
          <legend>{labels[group]}</legend>
          {(options[group] as readonly { value: string; label: string }[]).map((option) => (
            <label key={option.value}>
              <input
                type="checkbox"
                aria-label={group === "prices" ? `${option.label}, ${counts[group][option.value]} ${counts[group][option.value] === 1 ? "result" : "results"}` : option.label}
                checked={(filters[group] as string[]).includes(option.value)}
                onChange={() => onToggle(group, option.value)}
              />
              <span>{option.label}</span>
              <span className="catalog-facet-count">{counts[group][option.value]}</span>
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}

export function ShopGrid({ products, title = "All creative kits" }: { products: Product[]; title?: string }) {
  const currencies = useMemo(() => getCatalogCurrencies(products), [products]);
  const catalogFacets = useMemo(() => deriveCatalogFacets(products), [products]);
  const [filters, setFilters] = useState<CatalogFilterState>(emptyCatalogFilterState);
  const [visibleLimit, setVisibleLimit] = useState(24);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const options = useMemo(() => {
    const available = getAvailableFilterOptions(products, filters.currency);
    return {
      ...available,
      levels: catalogFacets.levels.length ? available.levels : [],
      times: catalogFacets.times.length ? available.times : [],
      materials: catalogFacets.materials.length ? available.materials : [],
    };
  }, [products, filters.currency, catalogFacets]);

  useEffect(() => {
    const syncFromLocation = () => {
      const next = parseCatalogFilterState(new URLSearchParams(window.location.search), products);
      if (!next.currency && currencies.length > 1) next.currency = currencies[0];
      setFilters(next);
      if (countActiveFilters(next)) setFiltersOpen(true);
    };
    syncFromLocation();
    window.addEventListener("popstate", syncFromLocation);
    return () => window.removeEventListener("popstate", syncFromLocation);
  }, [currencies, products]);

  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const previousOverflow = document.body.style.overflow;
    const focusableSelector = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';
    const drawer = drawerRef.current;
    const focusable = () => Array.from(drawer?.querySelectorAll<HTMLElement>(focusableSelector) ?? []);
    document.body.style.overflow = "hidden";
    focusable()[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileFiltersOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const elements = focusable();
      if (!elements.length) return;
      const first = elements[0];
      const last = elements.at(-1)!;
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
      mobileTriggerRef.current?.focus();
    };
  }, [mobileFiltersOpen]);

  const updateFilters = (next: CatalogFilterState) => {
    const normalized = parseCatalogFilterState(serializeCatalogFilterState(next, products), products);
    setFilters(normalized);
    const query = serializeCatalogFilterState(normalized, products).toString();
    window.history.replaceState({}, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  };

  const toggleFilter = (group: FilterGroupKey, value: string) => {
    const current = filters[group] as string[];
    const rawNext = {
      ...filters,
      [group]: current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    } as CatalogFilterState;
    updateFilters(rawNext);
  };

  const clearAll = () => updateFilters({
    ...emptyCatalogFilterState,
    currency: filters.currency || (currencies.length > 1 ? currencies[0] : ""),
  });
  const filtered = useMemo(() => filterAndSortProducts(products, filters), [products, filters]);
  const visible = filtered.slice(0, visibleLimit);
  const counts = useMemo(() => getFacetCounts(products, filters), [products, filters]);
  const normalizedFilters = serializeCatalogFilterState(filters, products).toString();
  useEffect(() => setVisibleLimit(24), [normalizedFilters]);
  const activeFilters = describeActiveFilters(filters, products);
  const activeCount = countActiveFilters(filters);

  return (
    <div className="shop-shell">
      <div className="shop-heading">
        <p className="eyebrow">THE COMPLETE COLLECTION</p>
        <h1>{title}</h1>
        <p>Explore creative projects across crochet, embroidery, painting, clay craft, and bookbinding.</p>
      </div>
      <div className="shop-toolbar">
        <label className="shop-search">
          <MagnifyingGlass />
          <span className="sr-only">Search this collection</span>
          <input
            value={filters.query}
            onChange={(event) => updateFilters({ ...filters, query: event.target.value })}
          />
        </label>
        <button
          className="catalog-filter-trigger"
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <Funnel /> Filters{activeCount ? ` (${activeCount})` : ""}
        </button>
        <button
          ref={mobileTriggerRef}
          className="catalog-filter-mobile-trigger"
          aria-label="Open mobile filters"
          aria-expanded={mobileFiltersOpen}
          onClick={() => setMobileFiltersOpen(true)}
        >
          <Funnel /> Filters{activeCount ? ` (${activeCount})` : ""}
        </button>
        <label>
          Sort by
          <select
            value={filters.sort}
            onChange={(event) => updateFilters({ ...filters, sort: event.target.value as CatalogSort })}
          >
            <option value="featured">Featured</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
        </label>
        {currencies.length > 1 && (
          <label className="catalog-currency">
            Currency
            <select aria-label="Catalog currency" value={filters.currency} onChange={(event) => updateFilters({ ...filters, currency: event.target.value, prices: [] })}>
              {currencies.map((currency) => <option key={currency}>{currency}</option>)}
            </select>
          </label>
        )}
      </div>
      {filtersOpen && (
        <div className="catalog-filter-panel">
          <FilterGroups filters={filters} onToggle={toggleFilter} options={options} counts={counts} />
        </div>
      )}
      {mobileFiltersOpen && (
        <div className="catalog-filter-mobile-shell">
          <button
            className="catalog-filter-backdrop"
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div
            ref={drawerRef}
            className="catalog-filter-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Filter kits"
          >
            <div className="catalog-filter-drawer-header">
              <h2>Filter kits</h2>
              <button aria-label="Close filters" onClick={() => setMobileFiltersOpen(false)}><X /></button>
            </div>
            <div className="catalog-filter-drawer-body">
              <FilterGroups filters={filters} onToggle={toggleFilter} options={options} counts={counts} />
            </div>
            <div className="catalog-filter-drawer-actions">
              <button className="catalog-filter-clear" onClick={clearAll}>Clear</button>
              <button className="button catalog-filter-apply" onClick={() => setMobileFiltersOpen(false)}>
                Show {filtered.length} {filtered.length === 1 ? "kit" : "kits"}
              </button>
            </div>
          </div>
        </div>
      )}
      {activeFilters.length > 0 && (
        <div className="catalog-filter-chips" aria-label="Active filters">
          {activeFilters.map(({ group, value, label }) => (
            <button
              key={`${group}-${value}`}
              className="catalog-filter-chip"
              aria-label={`Remove ${label} filter`}
              onClick={() => toggleFilter(group, value)}
            >
              {label} ×
            </button>
          ))}
          <button className="catalog-filter-clear" onClick={clearAll}>Clear all</button>
        </div>
      )}
      <p className="result-count" aria-live="polite">{filtered.length} thoughtfully curated kits</p>
      {visible.length ? (
        <div className="product-grid shop-products">
          {visible.map((product) => <ProductCard key={product.id} product={product} variant={getActivePurchasableVariant(product, filters.currency || undefined) ?? getCurrencyVariant(product, filters.currency || undefined) ?? null} />)}
        </div>
      ) : (
        <div className="no-results">
          <h2>No kits found</h2>
          <p>Try a broader search or clear the selected filters.</p>
          <button className="button" onClick={clearAll}>Clear all filters</button>
        </div>
      )}
      {visibleLimit < filtered.length && (
        <button className="button catalog-load-more" onClick={() => setVisibleLimit((limit) => limit + 24)}>Load more</button>
      )}
    </div>
  );
}
