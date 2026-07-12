import type { CartLine, CraftCategory, Product } from "./types";
import { catalog, getProduct, getProductsByCategory } from "./catalog";

export interface ProductQuery { category?: CraftCategory; search?: string; limit?: number }
export interface CheckoutResult { checkoutUrl: string | null; demo: boolean; message: string }
export interface CommerceAdapter {
  listProducts(query?: ProductQuery): Promise<Product[]>;
  getProduct(handle: string): Promise<Product | null>;
  createCheckout(lines: CartLine[]): Promise<CheckoutResult>;
}

export class LocalCommerceAdapter implements CommerceAdapter {
  async listProducts(query: ProductQuery = {}) {
    const source = query.category ? getProductsByCategory(query.category) : catalog;
    const filtered = query.search ? source.filter((product) => product.title.toLowerCase().includes(query.search!.toLowerCase())) : source;
    return filtered.slice(0, query.limit ?? filtered.length);
  }
  async getProduct(handle: string) { return getProduct(handle) ?? null; }
  async createCheckout(lines: CartLine[]): Promise<CheckoutResult> {
    return { checkoutUrl: null, demo: true, message: lines.length ? "Demo checkout ready" : "Cart is empty" };
  }
}

export const commerce: CommerceAdapter = new LocalCommerceAdapter();
