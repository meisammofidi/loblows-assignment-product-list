"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { buildGridItems } from "@/features/rich-content/buildGridItems";
import { richContentConfig } from "@/features/rich-content/config";
import { useCategories } from "@/hooks/useCategories";
import { useCategoryParam } from "@/hooks/useCategoryParam";
import { useColumns } from "@/hooks/useColumns";
import { useInView } from "@/hooks/useInView";
import { useInfiniteProducts } from "@/hooks/useInfiniteProducts";
import type { Product } from "@/types/product";
import { CategoryFilter } from "./CategoryFilter";
import { ProductGrid } from "./ProductGrid";
import { ProductTile } from "./ProductTile";
import type { GridItem } from "./types";

/**
 * The only container on the page: connects hooks (URL state, data, scroll
 * position) to the pure UI components.
 */
export function ProductListing() {
  const [category, setCategory] = useCategoryParam();
  const { data: categories = [] } = useCategories();
  const {
    products,
    total,
    status,
    error,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useInfiniteProducts(category);

  // A new filter starts a new list, so jump back to the top of it.
  const handleCategoryChange = useCallback(
    (next: string | null) => {
      setCategory(next);
      window.scrollTo({ top: 0 });
    },
    [setCategory],
  );

  // Start loading a little before the user reaches the bottom.
  const { ref: sentinelRef, inView } = useInView<HTMLDivElement>("400px");

  useEffect(() => {
    // Guards: no next page, a request already running, or the last one failed
    // (otherwise a failing request would retry in a loop while the sentinel stays visible).
    if (inView && hasNextPage && !isFetchingNextPage && !isFetchNextPageError) {
      void fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

  // Mock cart: only remembers which buttons were clicked.
  const [addedIds, setAddedIds] = useState<ReadonlySet<number>>(() => new Set());
  const handleAddToCart = useCallback((product: Product) => {
    setAddedIds((prev) => new Set(prev).add(product.id));
  }, []);

  // Rich content is placed by row, so the live column count is needed.
  const columns = useColumns();
  const items = useMemo<GridItem[]>(
    () => buildGridItems(products, richContentConfig, columns, !hasNextPage),
    [products, columns, hasNextPage],
  );

  return (
    <section aria-label="Products">
      <div className="sticky top-0 z-10 -mx-4 mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-background/95 px-4 py-3 backdrop-blur">
        <CategoryFilter
          categories={categories}
          selected={category}
          onChange={handleCategoryChange}
        />
        {status === "success" && (
          <p className="text-sm text-gray-500" aria-live="polite">
            Showing {products.length} of {total}
          </p>
        )}
      </div>

      {/* TODO step 7: replace with Skeleton / Error / Empty state components. */}
      {status === "pending" && <p className="text-gray-500">Loading products…</p>}

      {status === "error" && (
        <p className="text-red-600">
          {error?.message ?? "Something went wrong."}{" "}
          <button type="button" className="underline" onClick={() => void refetch()}>
            Retry
          </button>
        </p>
      )}

      {status === "success" && (
        <>
          <ProductGrid
            items={items}
            renderProduct={(product) => (
              <ProductTile
                product={product}
                isAdded={addedIds.has(product.id)}
                onAddToCart={handleAddToCart}
              />
            )}
          />

          <div ref={sentinelRef} aria-hidden className="h-px" />

          <div className="py-8 text-center text-sm text-gray-500">
            {isFetchingNextPage && "Loading more…"}
            {isFetchNextPageError && (
              <>
                Couldn&apos;t load more products.{" "}
                <button type="button" className="underline" onClick={() => void fetchNextPage()}>
                  Try again
                </button>
              </>
            )}
            {!hasNextPage && `You've seen all ${total} products.`}
          </div>
        </>
      )}
    </section>
  );
}
