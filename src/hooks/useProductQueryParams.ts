"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { parseProductQuery, writeProductQuery, type ProductQuery } from "@/lib/product-query";

/**
 * All listing state (category, price, rating, sort) lives in the URL, so it
 * can be shared and survives a reload. Updates use the native History API: no
 * page refresh, no server round trip, and Back undoes the last change. Next.js
 * keeps useSearchParams in sync with pushState.
 */
export function useProductQueryParams() {
  const searchParams = useSearchParams();
  const query = useMemo(() => parseProductQuery(searchParams), [searchParams]);

  const updateQuery = useCallback((patch: Partial<ProductQuery>) => {
    const current = new URLSearchParams(window.location.search);
    const next = writeProductQuery({ ...parseProductQuery(current), ...patch }, current).toString();
    window.history.pushState(null, "", next ? `?${next}` : window.location.pathname);
  }, []);

  return { query, updateQuery };
}
