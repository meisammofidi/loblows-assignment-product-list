import { publicEnv } from "@/config/env.public";
import { GRID_CLASS } from "../gridLayout";

/** Placeholder tiles shaped like ProductTile, shown while the first page loads. */
export function GridSkeleton({ count = publicEnv.productsPageSize }: { count?: number }) {
  return (
    <ul className={GRID_CLASS} aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="animate-pulse rounded-lg border border-gray-200 bg-white p-4">
          <div className="mb-3 aspect-square rounded bg-gray-200" />
          <div className="mb-2 h-4 rounded bg-gray-200" />
          <div className="mb-4 h-3 w-1/3 rounded bg-gray-200" />
          <div className="mb-3 h-5 w-1/4 rounded bg-gray-200" />
          <div className="h-9 rounded bg-gray-200" />
        </li>
      ))}
    </ul>
  );
}
