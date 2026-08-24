export type ProductCategory =
  | "Paddles"
  | "Balls"
  | "Bags"
  | "Court Essentials"
  | "Training Kits"
  | "Apparel";

export type ProductOptionName =
  | "Grip size"
  | "Weight class"
  | "Thickness"
  | "Size"
  | "Width (mm)"
  | "Length (cm)"
  | "Paddle Model"
  | "Color"
  | "Pack count"
  | "Bag size"
  | "Apparel size";

export type SkillLevel = "New player" | "Club regular" | "Competitive";

export type PlayStyle =
  | "Control"
  | "Power"
  | "All-court"
  | "Training"
  | "Travel"
  | "Recovery"
  | "Lifestyle";

export type ProductOption = {
  name: ProductOptionName;
  values: string[];
};

export type ProductVariant = {
  id: string;
  label: string;
  optionValues: Record<string, string>;
  price: number;
  inventoryStatus: "in-stock" | "low-stock" | "preorder";
  variantImage: string;
};

export type Product = {
  id: string;
  slug: string;
  brand: string;
  name: string;
  category: ProductCategory;
  tagline: string;
  description: string;
  price: number;
  compareAt?: number;
  image: string;
  gallery: string[];
  color: string;
  skillLevel: SkillLevel;
  playStyle: PlayStyle;
  options: ProductOption[];
  variants: ProductVariant[];
  specs: Record<string, string>;
  usapStatus: "See event rules" | "Training use";
  featured?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  kit?: boolean;
};

export type CartLine = {
  lineId: string;
  productId: string;
  variantId: string;
  quantity: number;
};
