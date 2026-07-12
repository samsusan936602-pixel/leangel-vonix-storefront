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

export interface Product {
  id: string;
  handle: string;
  title: string;
  tagline: string;
  description: string;
  category: CraftCategory;
  categoryLabel: string;
  skillLevel: "beginner" | "confident-beginner" | "intermediate" | "not-specified";
  projectHours: string;
  materials: string[];
  includes: string[];
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageAlt: string;
  colors: string[];
  rating: number;
  reviewCount: number;
  featured: boolean;
  variants: ProductVariant[];
  source: {
    type: "scraped-pending-license";
    license: "Pending commercial-use approval before launch";
    pageUrl: string;
    imageUrl: string;
    licenseUrl: string;
    fetchedAt: string;
  };
}

export interface CartLine {
  variantId: string;
  productHandle: string;
  title: string;
  variantTitle: string;
  price: number;
  image: string;
  quantity: number;
}
