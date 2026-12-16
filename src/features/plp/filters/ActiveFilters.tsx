export interface ActiveFilter<K extends string> {
  key: K;
  label: string;
}

export interface ActiveFiltersProps<K extends string> {
  filters: readonly ActiveFilter<K>[];
  onRemove: (key: K) => void;
  onClearAll: () => void;
}

/** Pure list of the applied filters, each removable, plus "Clear all". */
export function ActiveFilters<K extends string>({ filters, onRemove, onClearAll }: ActiveFiltersProps<K>) {
  if (filters.length === 0) return null;

  return (
    <div role="group" aria-label="Active filters" className="flex flex-wrap items-center gap-2">
      {filters.map((filter) => (
        <button
          key={filter.key}
          type="button"
          onClick={() => onRemove(filter.key)}
          aria-label={`Remove filter: ${filter.label}`}
          className="flex items-center gap-1 rounded-full bg-gray-200 px-3 py-1 text-sm text-gray-800 hover:bg-gray-300"
        >
          {filter.label}
          <span aria-hidden>✕</span>
        </button>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="px-1 text-sm text-gray-500 underline hover:text-gray-900"
      >
        Clear all
      </button>
    </div>
  );
}
