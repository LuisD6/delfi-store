export interface Product {
  id: string;
  description: string;
  images: string[];
  inStock: number;
  price: number;
  sizes: Size[];
  slug: string;
  tags: string[];
  title: string;
  //todo: type: Type;
  gender: Category;
}

export type Category = "men" | "women" | "kid" | "unisex";
export type Size =
  | "XS"
  | "S"
  | "M"
  | "L"
  | "XL"
  | "XXL"
  | "XXXL"
  | "UNICA"
  | "MX_22"
  | "MX_23"
  | "MX_24"
  | "MX_25"
  | "MX_26"
  | "MX_27"
  | "MX_28"
  | "MX_29"
  | "MX_30";
export type Type = "shirts" | "pants" | "hoodies" | "hats";
