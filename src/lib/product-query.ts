/**
 * Shared model of the listing query (filters + sort), with no framework code.
 * The URL hook (browser), the API client and the BFF route all use it, so
 * they agree on parameter names, allowed values and defaults.
 */

export const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "reviews", label: "Most Reviewed" },
] as const;
export type SortValue = (typeof SORT_OPTIONS)[number]["value"];
export const DEFAULT_SORT: SortValue = "featured";

/** Price ranges match the catalogue's two-cluster price spread. `min` inclusive, `max` exclusive. */
export const PRICE_RANGES = [
  { value: "under-25", min: null, max: 25 },
  { value: "25-100", min: 25, max: 100 },
  { value: "100-plus", min: 100, max: null },
] as const;
export type PriceRange = (typeof PRICE_RANGES)[number];
export type PriceRangeValue = PriceRange["value"];

export const RATING_OPTIONS = [{ value: "4", min: 4 }] as const;
export type RatingOption = (typeof RATING_OPTIONS)[number];
export type RatingValue = RatingOption["value"];

export interface ProductQuery {
  category: string | null;
  price: PriceRangeValue | null;
  rating: RatingValue | null;
  sort: SortValue;
}

export type FilterKey = "category" | "price" | "rating";
export const FILTER_KEYS: readonly FilterKey[] = ["category", "price", "rating"];
export const CLEAR_ALL_FILTERS = { category: null, price: null, rating: null } satisfies Partial<ProductQuery>;

/** Query patch that removes a single filter. */
export function clearFilterPatch(key: FilterKey): Partial<ProductQuery> {
  return { [key]: null } as Pick<ProductQuery, FilterKey>;
}

export const hasActiveFilters = (query: ProductQuery) =>
  FILTER_KEYS.some((key) => query[key] !== null);

export const getPriceRange = (value: PriceRangeValue): PriceRange =>
  PRICE_RANGES.find((range) => range.value === value)!;

export const getRatingOption = (value: RatingValue): RatingOption =>
  RATING_OPTIONS.find((option) => option.value === value)!;

function oneOf<T extends string>(options: readonly { value: T }[], raw: string | null): T | null {
  return options.find((option) => option.value === raw)?.value ?? null;
}

/** Reads and validates the query. Unknown values fall back to "no filter" / default sort. */
export function parseProductQuery(params: { get(name: string): string | null }): ProductQuery {
  return {
    category: params.get("category") || null,
    price: oneOf(PRICE_RANGES, params.get("price")),
    rating: oneOf(RATING_OPTIONS, params.get("rating")),
    sort: oneOf(SORT_OPTIONS, params.get("sort")) ?? DEFAULT_SORT,
  };
}

/**
 * Writes the query into search params in a fixed order, leaving out defaults.
 * Other params in `base` are kept. The fixed order also gives a stable cache key.
 */
export function writeProductQuery(
  query: ProductQuery,
  base: URLSearchParams = new URLSearchParams(),
): URLSearchParams {
  const params = new URLSearchParams(base);
  for (const key of ["category", "price", "rating", "sort"]) params.delete(key);
  if (query.category) params.set("category", query.category);
  if (query.price) params.set("price", query.price);
  if (query.rating) params.set("rating", query.rating);
  if (query.sort !== DEFAULT_SORT) params.set("sort", query.sort);
  return params;
}
