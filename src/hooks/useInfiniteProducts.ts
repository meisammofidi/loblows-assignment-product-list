"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { publicEnv } from "@/config/env.public";
import { fetchProductPage } from "@/lib/api-client";
import { dedupeById } from "@/lib/paginate";

const PAGE_SIZE = publicEnv.productsPageSize;

/**
 * Infinite list of products for a category (null = all).
 * - The query key includes the category, so changing the filter starts a
 *   fresh list, and a late response for the old filter can't overwrite it.
 * - Pages are flattened and deduped by id as a safety net.
 */
export function useInfiniteProducts(category: string | null) {
  const query = useInfiniteQuery({
    queryKey: ["products", category ?? "all"],
    queryFn: ({ pageParam, signal }) =>
      fetchProductPage({ category, offset: pageParam, limit: PAGE_SIZE, signal }),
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
