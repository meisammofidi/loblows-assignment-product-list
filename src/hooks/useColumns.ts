"use client";

import { useSyncExternalStore } from "react";
import { COLUMN_BREAKPOINTS, DEFAULT_COLUMNS } from "@/features/plp/gridLayout";

function subscribe(onChange: () => void) {
  const lists = COLUMN_BREAKPOINTS.map(({ query }) => window.matchMedia(query));
  lists.forEach((list) => list.addEventListener("change", onChange));
  return () => lists.forEach((list) => list.removeEventListener("change", onChange));
}

function getSnapshot(): number {
  const match = COLUMN_BREAKPOINTS.find(({ query }) => window.matchMedia(query).matches);
  return match?.columns ?? DEFAULT_COLUMNS;
}

/**
 * Live column count of the product grid, read from the same breakpoints as
 * the CSS grid. The server can't know the width, so it renders DEFAULT_COLUMNS.
 */
export function useColumns(): number {
  return useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_COLUMNS);
}
