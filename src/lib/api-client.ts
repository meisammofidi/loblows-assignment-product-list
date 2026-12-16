import type { ProductPage } from "@/types/product";
import { writeProductQuery, type ProductQuery } from "./product-query";

/** Browser-side client for our BFF. The browser never calls Fake Store directly. */
export async function fetchProductPage(params: {
  query: ProductQuery;
  offset: number;
  limit: number;
  signal?: AbortSignal;
}): Promise<ProductPage> {
  const search = writeProductQuery(params.query);
  search.set("offset", String(params.offset));
  search.set("limit", String(params.limit));

  const res = await fetch(`/api/products?${search}`, { signal: params.signal });
  if (!res.ok) throw new Error(`Failed to load products (${res.status})`);
  return (await res.json()) as ProductPage;
}

export async function fetchCategories(signal?: AbortSignal): Promise<string[]> {
  const res = await fetch("/api/categories", { signal });
  if (!res.ok) throw new Error(`Failed to load categories (${res.status})`);
  return (await res.json()) as string[];
}
