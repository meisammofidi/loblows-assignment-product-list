"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useInView } from "@/hooks/useInView";
import { useInfiniteProducts } from "@/hooks/useInfiniteProducts";
import type { Product } from "@/types/product";
import { ProductGrid } from "./ProductGrid";
import { ProductTile } from "./ProductTile";
import type { GridItem } from "./types";

/**
 * The only container on the page: connects hooks (data, scroll position)
 * to the pure UI components. No markup decisions live in the hooks.
 */
export function ProductListing() {
  const category = null; // step 5: read from the URL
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

  const items = useMemo<GridItem[]>(
    () => products.map((product) => ({ kind: "product", key: `product-${product.id}`, product })),
    [products],
  );

  // TODO step 7: replace with Skeleton / Error / Empty state components.
  if (status === "pending") return <p className="text-gray-500">Loading products…</p>;
  if (status === "error") {
    return (
      <p className="text-red-600">
        {error?.message ?? "Something went wrong."}{" "}
        <button type="button" className="underline" onClick={() => void refetch()}>
          Retry
        </button>
      </p>
    );
  }

  return (
    <section aria-label="Products">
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

      <div className="py-8 text-center text-sm text-gray-500" aria-live="polite">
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
    </section>
  );
}
