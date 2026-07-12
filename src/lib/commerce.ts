import { createCheckoutQuote, validateCheckout } from "./checkout";
import type { CheckoutConfirmation, CheckoutFields, CheckoutQuote } from "./checkout";
import type { CartLine, CraftCategory, Product } from "./types";
import { catalog, getProduct, getProductsByCategory } from "./catalog";
import { reconcileCartLines } from "./cart";

export interface ProductQuery { category?: CraftCategory; search?: string; limit?: number }
export interface SubmitCheckoutInput {
  fields: CheckoutFields;
  lines: CartLine[];
  quote: CheckoutQuote;
}
export interface CommerceAdapter {
  listProducts(query?: ProductQuery): Promise<Product[]>;
  getProduct(handle: string): Promise<Product | null>;
  submitCheckout(input: SubmitCheckoutInput): Promise<CheckoutConfirmation>;
}

export class LocalCommerceAdapter implements CommerceAdapter {
  async listProducts(query: ProductQuery = {}) {
    const source = query.category ? getProductsByCategory(query.category) : catalog;
    const filtered = query.search ? source.filter((product) => product.title.toLowerCase().includes(query.search!.toLowerCase())) : source;
    return filtered.slice(0, query.limit ?? filtered.length);
  }
  async getProduct(handle: string) { return getProduct(handle) ?? null; }
  async submitCheckout(input: SubmitCheckoutInput): Promise<CheckoutConfirmation> {
    if (Object.keys(validateCheckout(input.fields)).length) throw new Error("Checkout fields are invalid");
    const lines = reconcileCartLines(input.lines, catalog);
    if (!lines.length || lines.length !== input.lines.length) throw new Error("Cart contents are no longer available");
    const quote = createCheckoutQuote(lines);
    if (JSON.stringify(quote) !== JSON.stringify(input.quote)) throw new Error("Checkout quote is invalid");
    return {
      id: `QNS-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      currencyCode: input.quote.currencyCode,
      total: input.quote.total,
      itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
    };
  }
}

export const commerce: CommerceAdapter = new LocalCommerceAdapter();
