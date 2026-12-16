export interface ProductRating {
  rate: number;
  count: number;
}

export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: ProductRating;
}

/** Response contract of our BFF endpoint `GET /api/products`. */
export interface ProductPage {
  items: Product[];
  total: number;
  /** Offset to request next, or `null` when every matching product was returned. */
  nextOffset: number | null;
}
