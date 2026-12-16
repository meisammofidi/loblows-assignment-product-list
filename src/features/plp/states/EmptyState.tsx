export interface EmptyStateProps {
  /** Shown only when a filter is active, so the user has a way out. */
  onClearFilter?: () => void;
}

export function EmptyState({ onClearFilter }: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-gray-300 px-6 py-16 text-center">
      <p className="text-lg font-semibold">No products found</p>
      <p className="mt-1 text-sm text-gray-500">
        {onClearFilter ? "Nothing matches these filters." : "There are no products to show right now."}
      </p>
      {onClearFilter && (
        <button
          type="button"
          onClick={onClearFilter}
          className="mt-4 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
        >
          Clear all filters
        </button>
      )}
    </div>
  );
}
