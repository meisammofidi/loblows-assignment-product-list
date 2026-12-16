"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";

const CATEGORY_PARAM = "category";

/**
 * The selected category lives in the URL (?category=...), so it can be shared
 * and survives a reload. Updates use the native History API: no page refresh,
 * no server round trip, and Back undoes a filter. Next.js keeps
 * useSearchParams in sync with pushState.
 */
export function useCategoryParam() {
  const searchParams = useSearchParams();
  const category = searchParams.get(CATEGORY_PARAM);

  const setCategory = useCallback((next: string | null) => {
    const params = new URLSearchParams(window.location.search);
    if (next) params.set(CATEGORY_PARAM, next);
    else params.delete(CATEGORY_PARAM);

    const query = params.toString();
    window.history.pushState(null, "", query ? `?${query}` : window.location.pathname);
  }, []);

  return [category, setCategory] as const;
}
