export interface ListFooterProps {
  total: number;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
  onRetry: () => void;
}

/** Status below the grid: loading more, a failed page, or the end of the list. */
export function ListFooter({
  total,
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError,
  onRetry,
}: ListFooterProps) {
  return (
    <div className="flex justify-center py-8 text-sm text-gray-500" aria-live="polite">
      {isFetchingNextPage && (
        <span className="flex items-center gap-2">
          <span
            aria-hidden
            className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-gray-700"
          />
          Loading more products…
        </span>
      )}

      {isFetchNextPageError && !isFetchingNextPage && (
        <span role="alert">
          Couldn&apos;t load more products.{" "}
          <button type="button" onClick={onRetry} className="font-medium underline">
            Try again
          </button>
        </span>
      )}

      {!hasNextPage && <span>You&apos;ve seen all {total} products.</span>}
    </div>
  );
}
