import type { ProductPage } from "@/types/product";

/** Browser-side client for our BFF. The browser never calls Fake Store directly. */
export async function fetchProductPage(params: {
  category: string | null;
  offset: number;
  limit: number;
  signal?: AbortSignal;
}): Promise<ProductPage> {
  const search = new URLSearchParams({
    offset: String(params.offset),
    limit: String(params.limit),
  });
  if (params.category) search.set("category", params.category);

  const res = await fetch(`/api/products?${search}`, { signal: params.signal });
  if (!res.ok) throw new Error(`Failed to load products (${res.status})`);
  return (await res.json()) as ProductPage;
}

export async function fetchCategories(signal?: AbortSignal): Promise<string[]> {
  const res = await fetch("/api/categories", { signal });
  if (!res.ok) throw new Error(`Failed to load categories (${res.status})`);
  return (await res.json()) as string[];
}
