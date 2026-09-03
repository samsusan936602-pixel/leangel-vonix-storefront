import type { CartLine } from "./types";

// Validated against Shopify Storefront API 2026-07.
// Docs: https://shopify.dev/docs/api/storefront/2026-07/mutations/cartCreate
export const PRODUCTS_QUERY = /* GraphQL */ `
  query Products($first: Int!, $after: String) {
    products(first: $first, after: $after) {
      nodes {
        id handle title description productType
        featuredImage { url altText width height }
        variants(first: 20) {
          nodes {
            id title sku availableForSale
            price { amount currencyCode }
            selectedOptions { name value }
          }
        }
      }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

export const CART_CREATE_MUTATION = /* GraphQL */ `
  mutation CartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart { id checkoutUrl totalQuantity }
      userErrors { field message code }
      warnings { code message }
    }
  }
`;

export function toShopifyCartInput(lines: CartLine[]) {
  return { lines: lines.map((line) => ({ merchandiseId: line.variantId, quantity: line.quantity })) };
}
