"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { publicEnv } from "@/config/env.public";
import { fetchProductPage } from "@/lib/api-client";
import { dedupeById } from "@/lib/paginate";
import { writeProductQuery, type ProductQuery } from "@/lib/product-query";

const PAGE_SIZE = publicEnv.productsPageSize;

/**
 * Infinite list of products for the current filters + sort.
 * - The cache key is the normalized query string, so any filter or sort change
 *   starts a fresh list, and a late response for an old query can't overwrite it.
 * - Pages are flattened and deduped by id as a safety net.
 */
export function useInfiniteProducts(productQuery: ProductQuery) {
  const query = useInfiniteQuery({
    queryKey: ["products", writeProductQuery(productQuery).toString()],
    queryFn: ({ pageParam, signal }) =>
      fetchProductPage({ query: productQuery, offset: pageParam, limit: PAGE_SIZE, signal }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextOffset ?? undefined,
  });

  const products = useMemo(
    () => dedupeById(query.data?.pages.flatMap((page) => page.items) ?? []),
    [query.data],
  );

  return {
    products,
    total: query.data?.pages[0]?.total ?? 0,
    /**
     * True once any page has loaded. Use this, not `status`, to decide whether
     * to show the grid: when a *later* page fails, TanStack Query sets
     * status to "error" but keeps the pages that already loaded.
     */
    hasData: query.data !== undefined,
    isPending: query.isPending,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    hasNextPage: query.hasNextPage,
    fetchNextPage: query.fetchNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    isFetchNextPageError: query.isFetchNextPageError,
  };
}
