import type { Product } from "@/types/product";
import {
  getPriceRange,
  getRatingOption,
  type ProductQuery,
  type SortValue,
} from "./product-query";

/**
 * How many "average" reviews a product's rating is blended with when sorting
 * by Top Rated, so 4.8★ from 70 reviews doesn't automatically beat 4.7★ from
 * 500 (Bayesian average).
 */
const RATING_PRIOR_WEIGHT = 100;

/**
 * Filters, then sorts the full catalogue. Runs in the BFF *before*
 * pagination, so every page agrees with the same order. Sorting only the pages
 * already loaded in the browser would reshuffle as the user scrolls.
 */
export function applyProductQuery(products: readonly Product[], query: ProductQuery): Product[] {
  const range = query.price ? getPriceRange(query.price) : null;
  const minRating = query.rating ? getRatingOption(query.rating).min : null;

  const filtered = products.filter(
    (p) =>
      (!query.category || p.category === query.category) &&
      (!range || ((range.min === null || p.price >= range.min) && (range.max === null || p.price < range.max))) &&
      (minRating === null || p.rating.rate >= minRating),
  );

  return sortProducts(filtered, query.sort, products);
}

function sortProducts(
  products: readonly Product[],
  sort: SortValue,
  catalogue: readonly Product[],
): Product[] {
  if (sort === "featured") return [...products]; // upstream order

  const meanRating = catalogue.reduce((sum, p) => sum + p.rating.rate, 0) / (catalogue.length || 1);
  const weighted = (p: Product) =>
    (p.rating.count * p.rating.rate + RATING_PRIOR_WEIGHT * meanRating) /
    (p.rating.count + RATING_PRIOR_WEIGHT);

  const compare: Record<Exclude<SortValue, "featured">, (a: Product, b: Product) => number> = {
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    rating: (a, b) => weighted(b) - weighted(a),
    reviews: (a, b) => b.rating.count - a.rating.count,
  };

  // Tie-break on id so the order is identical on every request (pages never overlap).
  return [...products].sort((a, b) => compare[sort](a, b) || a.id - b.id);
}
