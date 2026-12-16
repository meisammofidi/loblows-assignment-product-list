"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchCategories } from "@/lib/api-client";

/** Category list for the filter. It rarely changes, so it never goes stale in a session. */
export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: ({ signal }) => fetchCategories(signal),
    staleTime: Infinity,
  });
}
