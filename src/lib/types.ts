export type CraftCategory = "crochet" | "embroidery" | "painting" | "clay" | "bookbinding";

export interface Money {
  amount: number;
  currencyCode: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  title: string;
  price: Money;
  selectedOptions: Record<string, string>;
  availableForSale: boolean;
}

export type ProductAvailability = "available" | "unavailable";

export interface Product {
  id: string;
  handle: string;
  title: string;
  brand?: string;
  tagline?: string;
  description: string;
  category: CraftCategory;
  categoryLabel: string;
  skillLevel?: "beginner" | "confident-beginner" | "intermediate";
  projectHours?: string;
  materials?: string[];
  includes?: string[];
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageAlt: string;
  colors?: string[];
  featured: boolean;
  availability: ProductAvailability;
  variants: ProductVariant[];
}

export interface CatalogProduct extends Omit<Product, "availability" | "skillLevel" | "projectHours"> {
  skillLevel: Product["skillLevel"] | "not-specified";
  projectHours: string;
  rating: number;
  reviewCount: number;
  source: {
    type: "scraped-pending-license";
    license: string;
    pageUrl: string;
    imageUrl: string;
    licenseUrl: string;
    fetchedAt: string;
  };
}

export interface CartLine {
  variantId: string;
  sku: string;
  productHandle: string;
  title: string;
  variantTitle: string;
  price: number;
  currencyCode: string;
  image: string;
  quantity: number;
}
