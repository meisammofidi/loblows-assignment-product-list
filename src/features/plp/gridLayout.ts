/**
 * Single source of truth for the responsive grid.
 * Tailwind needs literal class names, so keep GRID_CLASS and
 * COLUMN_BREAKPOINTS in sync (md = 768px, lg = 1024px).
 */
export const GRID_CLASS = "grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4";

/** Widest first; used by useColumns() to know the live column count. */
export const COLUMN_BREAKPOINTS = [
  { query: "(min-width: 1024px)", columns: 4 },
  { query: "(min-width: 768px)", columns: 3 },
] as const;

export const DEFAULT_COLUMNS = 2;
