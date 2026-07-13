import { isPurchasableVariant } from "./catalog-public";
import type { CartLine, Product } from "./types";

type NewCartLine = Omit<CartLine, "quantity">;

export type AddCartItemResult =
  | { ok: true; lines: CartLine[] }
  | { ok: false; reason: "currency-mismatch"; lines: CartLine[] };

export function cartCurrency(lines: CartLine[]): string | null {
  return lines[0]?.currencyCode ?? null;
}

function parseCartLines(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];
  return value.filter((line): line is CartLine => Boolean(
    line && typeof line === "object" &&
    typeof line.variantId === "string" &&
    typeof line.sku === "string" && line.sku.length > 0 &&
    typeof line.productHandle === "string" &&
    typeof line.title === "string" &&
    typeof line.variantTitle === "string" &&
    typeof line.image === "string" &&
    typeof line.price === "number" && Number.isFinite(line.price) && line.price >= 0 &&
    typeof line.currencyCode === "string" && /^[A-Z]{3}$/.test(line.currencyCode) &&
    Number.isInteger(line.quantity) && line.quantity > 0,
  ));
}

export function validateCartLines(value: unknown): CartLine[] {
  const valid = parseCartLines(value);
  const currency = valid[0]?.currencyCode;
  return currency ? valid.filter((line) => line.currencyCode === currency) : [];
}

export function reconcileCartLines(value: unknown, products: Product[]): CartLine[] {
  const reconciled = parseCartLines(value).flatMap((line) => {
    const product = products.find((entry) => entry.handle === line.productHandle);
    const variant = product?.variants.find((entry) => entry.id === line.variantId);
    if (!product || product.availability !== "available" || !isPurchasableVariant(variant)) return [];
    return [{ variantId: variant.id, sku: variant.sku, productHandle: product.handle, title: product.title,
      variantTitle: variant.title, price: variant.price.amount, currencyCode: variant.price.currencyCode,
      image: product.image, quantity: line.quantity }];
  });
  const currency = reconciled[0]?.currencyCode;
  return currency ? reconciled.filter((line) => line.currencyCode === currency) : [];
}

export function addCartItem(lines: CartLine[], item: NewCartLine, quantity = 1): AddCartItemResult {
  const currency = cartCurrency(lines);
  if (currency && currency !== item.currencyCode) {
    return { ok: false, reason: "currency-mismatch", lines };
  }
  const existing = lines.find((line) => line.variantId === item.variantId);
  if (!existing) return { ok: true, lines: [...lines, { ...item, quantity }] };
  return { ok: true, lines: lines.map((line) =>
    line.variantId === item.variantId ? { ...line, quantity: line.quantity + quantity } : line,
  ) };
}

export function updateCartItem(lines: CartLine[], variantId: string, quantity: number): CartLine[] {
  if (quantity <= 0) return lines.filter((line) => line.variantId !== variantId);
  return lines.map((line) => (line.variantId === variantId ? { ...line, quantity } : line));
}

export function cartSubtotal(lines: CartLine[]): number {
  if (new Set(lines.map((line) => line.currencyCode)).size > 1) {
    throw new Error("Mixed currencies cannot be totaled");
  }
  return Number(lines.reduce((sum, line) => sum + line.price * line.quantity, 0).toFixed(2));
}
