import { describe, expect, it } from "vitest";
import { catalog } from "./catalog";
import {
  emptyCatalogFilterState,
  filterAndSortProducts,
  getAvailableFilterOptions,
  getFacetCounts,
  parseCatalogFilterState,
  serializeCatalogFilterState,
} from "./catalog-filters";

describe("catalog filter query state", () => {
  it("parses supported values and ignores unknown values", () => {
    const state = parseCatalogFilterState(
      new URLSearchParams(
        "q=journal&category=bookbinding,unknown&price=60-plus&level=beginner&time=7-to-10&material=archival-paper&sort=price-high",
      ),
    );

    expect(state).toEqual({
      query: "journal",
      currency: "",
      categories: ["bookbinding"],
      prices: ["60-plus"],
      levels: ["beginner"],
      times: ["7-to-10"],
      materials: [],
      sort: "price-high",
    });
  });

  it("round-trips the selected USD currency", () => {
    const state = parseCatalogFilterState(new URLSearchParams("currency=USD"));
    expect(state.currency).toBe("USD");
    expect(serializeCatalogFilterState(state).toString()).toBe("currency=USD");
  });

  it("serializes values in stable catalog order and omits defaults", () => {
    const query = serializeCatalogFilterState({
      ...emptyCatalogFilterState,
      categories: ["bookbinding", "crochet"],
      prices: ["60-plus", "under-40"],
      levels: ["confident-beginner", "beginner"],
    });

    expect(query.toString()).toBe(
      "category=crochet%2Cbookbinding&price=under-40%2C60-plus&level=beginner%2Cconfident-beginner",
    );
  });
});

describe("catalog filtering", () => {
  it("does not match products with unknown time to a time range", () => {
    const product = { ...catalog[0], projectHours: undefined };
    expect(filterAndSortProducts([product], {
      ...emptyCatalogFilterState,
      times: ["up-to-6"],
    })).toEqual([]);
  });

  it("filters and sorts prices only inside the selected currency", () => {
    const usd = { ...catalog[0], id: "usd", variants: [{ ...catalog[0].variants[0], price: { amount: 50, currencyCode: "USD" } }] };
    const aud = { ...catalog[1], id: "aud", variants: [{ ...catalog[1].variants[0], price: { amount: 10, currencyCode: "AUD" } }] };
    const result = filterAndSortProducts([usd, aud], {
      ...emptyCatalogFilterState,
      currency: "USD",
      sort: "price-low",
    });
    expect(result.map((product) => product.id)).toEqual(["usd"]);
  });

  it("keeps unavailable products with a structurally valid variant in ordinary browsing", () => {
    const invalid = { ...catalog[0], variants: [{ ...catalog[0].variants[0], availableForSale: false }] };
    expect(filterAndSortProducts([invalid], emptyCatalogFilterState)).toEqual([invalid]);
  });

  it("excludes unavailable products from price filters and sorts them after priced products", () => {
    const base = catalog[0].variants[0];
    const unavailable = { ...catalog[0], id: "unavailable", variants: [{ ...base, availableForSale: false, price: { amount: 1, currencyCode: "USD" } }] };
    const available = { ...catalog[1], id: "available", variants: [{ ...catalog[1].variants[0], availableForSale: true, price: { amount: 50, currencyCode: "USD" } }] };
    expect(filterAndSortProducts([unavailable, available], { ...emptyCatalogFilterState, currency: "USD", prices: ["under-40"] })).toEqual([]);
    expect(filterAndSortProducts([unavailable, available], { ...emptyCatalogFilterState, currency: "USD", sort: "price-low" }).map(({ id }) => id)).toEqual(["available", "unavailable"]);
    expect(filterAndSortProducts([unavailable, available], { ...emptyCatalogFilterState, currency: "USD", sort: "price-high" }).map(({ id }) => id)).toEqual(["available", "unavailable"]);
  });

  it("derives only filter options backed by catalog values", () => {
    const options = getAvailableFilterOptions(catalog, "USD");
    expect(options.materials).toContainEqual({ value: "acrylic-paint", label: "Acrylic paint" });
    expect(options.materials).toContainEqual({ value: "dmc-pearl-cotton", label: "DMC Pearl Cotton" });
    expect(options.times).toEqual([
      { value: "up-to-6", label: "Up to 6 hours" },
      { value: "11-plus", label: "11+ hours" },
    ]);
  });

  it("derives a deterministic option for every legitimate catalog material", () => {
    const products = [{ ...catalog[0], materials: ["Washi Paper"] }, { ...catalog[1], materials: ["Alpaca Wool", "Washi Paper"] }];
    expect(getAvailableFilterOptions(products, "").materials).toEqual([
      { value: "alpaca-wool", label: "Alpaca Wool" },
      { value: "washi-paper", label: "Washi Paper" },
    ]);
    const state = parseCatalogFilterState(new URLSearchParams("material=washi-paper"), products);
    expect(filterAndSortProducts(products, state)).toHaveLength(2);
  });

  it("filters with the selected-currency variant when it is not first", () => {
    const product = {
      ...catalog[0],
      variants: [
        { ...catalog[0].variants[0], id: "aud", price: { amount: 10, currencyCode: "AUD" } },
        { ...catalog[0].variants[0], id: "usd", price: { amount: 65, currencyCode: "USD" } },
      ],
    };
    expect(filterAndSortProducts([product], {
      ...emptyCatalogFilterState,
      currency: "USD",
      prices: ["60-plus"],
    })).toEqual([product]);
  });

  it("sorts by selected-currency variants when they are not first", () => {
    const high = { ...catalog[0], id: "high", variants: [
      { ...catalog[0].variants[0], id: "high-aud", price: { amount: 1, currencyCode: "AUD" } },
      { ...catalog[0].variants[0], id: "high-usd", price: { amount: 80, currencyCode: "USD" } },
    ] };
    const low = { ...catalog[1], id: "low", variants: [
      { ...catalog[1].variants[0], id: "low-aud", price: { amount: 100, currencyCode: "AUD" } },
      { ...catalog[1].variants[0], id: "low-usd", price: { amount: 20, currencyCode: "USD" } },
    ] };
    expect(filterAndSortProducts([high, low], {
      ...emptyCatalogFilterState,
      currency: "USD",
      sort: "price-low",
    }).map(({ id }) => id)).toEqual(["low", "high"]);
  });

  it("offers only price bands backed by the selected currency", () => {
    expect(getAvailableFilterOptions(catalog, "USD").prices.map(({ value }) => value)).toEqual([
      "under-40", "40-60", "60-plus",
    ]);
    expect(getAvailableFilterOptions(catalog, "AUD").prices.map(({ value }) => value)).toEqual([]);
  });

  it("counts each facet against the other active filters", () => {
    const counts = getFacetCounts(catalog, {
      ...emptyCatalogFilterState,
      categories: ["bookbinding"],
    });
    expect(counts.categories.bookbinding).toBe(20);
    expect(counts.categories.crochet).toBe(20);
    expect(counts.levels.beginner).toBeGreaterThan(0);
  });
  it("handles products with omitted optional visitor facts", () => {
    const product = {
      ...catalog[0],
      skillLevel: undefined,
      projectHours: undefined,
      materials: undefined,
    };

    expect(filterAndSortProducts([product], emptyCatalogFilterState)).toEqual([product]);
    expect(filterAndSortProducts([product], {
      ...emptyCatalogFilterState,
      levels: ["beginner"],
      times: ["up-to-6"],
      materials: ["archival-paper"],
    })).toEqual([]);
  });

  it("uses OR within a family and AND between families", () => {
    const result = filterAndSortProducts(catalog, {
      ...emptyCatalogFilterState,
      categories: ["crochet", "bookbinding"],
      prices: ["under-40", "40-60"],
      levels: ["beginner"],
    });

    expect(result.length).toBeGreaterThan(0);
    expect(result.every((product) => ["crochet", "bookbinding"].includes(product.category))).toBe(true);
    expect(result.every((product) => product.variants[0].price.amount < 60)).toBe(true);
    expect(result.every((product) => product.skillLevel === "beginner")).toBe(true);
  });

  it("sorts a filtered result without mutating the catalog", () => {
    const originalFirst = catalog[0];
    const result = filterAndSortProducts(catalog, {
      ...emptyCatalogFilterState,
      categories: ["painting"],
      sort: "price-high",
    });

    expect(result[0].variants[0].price.amount).toBeGreaterThanOrEqual(
      result.at(-1)!.variants[0].price.amount,
    );
    expect(catalog[0]).toBe(originalFirst);
  });

  it.each([
    [39.99, "under-40"],
    [40, "40-60"],
    [59.99, "40-60"],
    [60, "60-plus"],
  ] as const)("places $%s in the %s price band", (amount, price) => {
    const product = {
      ...catalog[0],
      variants: [{ ...catalog[0].variants[0], price: { amount, currencyCode: "USD" as const } }],
    };

    expect(filterAndSortProducts([product], {
      ...emptyCatalogFilterState,
      prices: [price],
    })).toEqual([product]);
  });

  it.each([
    [6, "up-to-6"],
    [7, "7-to-10"],
    [10, "7-to-10"],
    [11, "11-plus"],
  ] as const)("places a %s-hour project in the %s time band", (hours, time) => {
    const product = { ...catalog[0], projectHours: `${hours}–${hours + 2} hrs` };

    expect(filterAndSortProducts([product], {
      ...emptyCatalogFilterState,
      times: [time],
    })).toEqual([product]);
  });
});
