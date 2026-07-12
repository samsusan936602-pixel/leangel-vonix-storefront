import type { CartLine } from "./types";

type NewCartLine = Omit<CartLine, "quantity">;

export function addCartItem(lines: CartLine[], item: NewCartLine, quantity = 1): CartLine[] {
  const existing = lines.find((line) => line.variantId === item.variantId);
  if (!existing) return [...lines, { ...item, quantity }];
  return lines.map((line) =>
    line.variantId === item.variantId ? { ...line, quantity: line.quantity + quantity } : line,
  );
}

export function updateCartItem(lines: CartLine[], variantId: string, quantity: number): CartLine[] {
  if (quantity <= 0) return lines.filter((line) => line.variantId !== variantId);
  return lines.map((line) => (line.variantId === variantId ? { ...line, quantity } : line));
}

export function cartSubtotal(lines: CartLine[]): number {
  return Number(lines.reduce((sum, line) => sum + line.price * line.quantity, 0).toFixed(2));
}
