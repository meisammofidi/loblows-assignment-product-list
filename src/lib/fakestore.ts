import "server-only";
import { cacheLife } from "next/cache";
import { serverEnv } from "@/config/env.server";
import fallbackProducts from "@/data/products.fallback.json";
import type { Product } from "@/types/product";

/**
 * The only module that talks to the Fake Store API.
 * Fake Store has no offset pagination (20 products total), so we fetch the
 * full list once, cache it, and let the BFF route handlers filter and page it.
 */
export async function getAllProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");

  try {
    const res = await fetch(new URL("/products", serverEnv.fakestoreApiUrl));
    if (!res.ok) throw new Error(`Fake Store responded ${res.status}`);
    return (await res.json()) as Product[];
  } catch (error) {
    // The upstream API sometimes rate-limits or blocks server requests.
    console.warn("[fakestore] upstream failed, serving fallback data:", error);
    return fallbackProducts as Product[];
  }
}

export async function getCategories(): Promise<string[]> {
  const products = await getAllProducts();
  return [...new Set(products.map((p) => p.category))];
}
