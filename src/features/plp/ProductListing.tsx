"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { buildGridItems } from "@/features/rich-content/buildGridItems";
import { bannerPlacementSetting, richContentConfig } from "@/features/rich-content/config";
import { getSlotRow, withSlotRow } from "@/features/rich-content/placement";
import { useBannerRowParam } from "@/hooks/useBannerRowParam";
import { useCategories } from "@/hooks/useCategories";
import { useColumns } from "@/hooks/useColumns";
import { useInView } from "@/hooks/useInView";
import { useInfiniteProducts } from "@/hooks/useInfiniteProducts";
import { useProductQueryParams } from "@/hooks/useProductQueryParams";
import {
  CLEAR_ALL_FILTERS,
  clearFilterPatch,
  hasActiveFilters,
  type FilterKey,
  type ProductQuery,
} from "@/lib/product-query";
import type { Product } from "@/types/product";
import { ProductToolbar } from "./filters/ProductToolbar";
import { ProductGrid } from "./ProductGrid";
import { ProductTile } from "./ProductTile";
import { EmptyState } from "./states/EmptyState";
import { ErrorState } from "./states/ErrorState";
import { GridSkeleton } from "./states/GridSkeleton";
import { ListFooter } from "./states/ListFooter";
import type { GridItem } from "./types";

/**
 * The only container on the page: connects hooks (URL state, data, scroll
 * position) to the pure UI components.
 */
export function ProductListing() {
  const { query, updateQuery } = useProductQueryParams();
  const { data: categories = [] } = useCategories();
  const {
    products,
    total,
    hasData,
    isPending,
    isError,
    error,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useInfiniteProducts(query);

  // Any filter or sort change starts a new list, so jump back to the top of it.
  const changeQuery = useCallback(
    (patch: Partial<ProductQuery>) => {
      updateQuery(patch);
      window.scrollTo({ top: 0 });
    },
    [updateQuery],
  );
  const removeFilter = useCallback((key: FilterKey) => changeQuery(clearFilterPatch(key)), [changeQuery]);
  const clearFilters = useCallback(() => changeQuery(CLEAR_ALL_FILTERS), [changeQuery]);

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

  // Grid setting: the user can move the banner; otherwise the config's row is used.
  const [userBannerRow, setBannerRow] = useBannerRowParam(bannerPlacementSetting.rowOptions);
  const defaultBannerRow = getSlotRow(richContentConfig, bannerPlacementSetting.slotId);
  const slots = useMemo(
    () => withSlotRow(richContentConfig, bannerPlacementSetting.slotId, userBannerRow),
    [userBannerRow],
  );

  // Rich content is placed by row, so the live column count is needed.
  const columns = useColumns();
  const items = useMemo<GridItem[]>(
    () => buildGridItems(products, slots, columns, !hasNextPage),
    [products, slots, columns, hasNextPage],
  );

  // The first row is visible on load, so its images shouldn't be lazy-loaded.
  const eagerIds = useMemo(
    () => new Set(products.slice(0, columns).map((product) => product.id)),
    [products, columns],
  );

  return (
    <section aria-label="Products">
      <ProductToolbar
        query={query}
        categories={categories}
        resultCount={hasData ? total : null}
        onChange={changeQuery}
        onRemoveFilter={removeFilter}
        onClearFilters={clearFilters}
        bannerRow={
          defaultBannerRow === null
            ? undefined
            : {
                value: userBannerRow ?? defaultBannerRow,
                options: bannerPlacementSetting.rowOptions,
                onChange: setBannerRow,
              }
        }
      />

      {isPending && <GridSkeleton />}

      {/* Only a failed *first* page replaces the grid; a failed later page is shown in ListFooter. */}
      {!hasData && isError && (
        <ErrorState message={error?.message} onRetry={() => void refetch()} />
      )}

      {hasData && products.length === 0 && (
        <EmptyState onClearFilter={hasActiveFilters(query) ? clearFilters : undefined} />
      )}

      {hasData && products.length > 0 && (
        <>
          <ProductGrid
            items={items}
            renderProduct={(product) => (
              <ProductTile
                product={product}
                eager={eagerIds.has(product.id)}
                isAdded={addedIds.has(product.id)}
                onAddToCart={handleAddToCart}
              />
            )}
          />

          <div ref={sentinelRef} aria-hidden className="h-px" />

          <ListFooter
            total={total}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            isFetchNextPageError={isFetchNextPageError}
            onRetry={() => void fetchNextPage()}
          />
        </>
      )}
    </section>
  );
}
