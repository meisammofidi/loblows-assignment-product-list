export interface CategoryFilterProps {
  categories: readonly string[];
  selected: string | null;
  onChange: (category: string | null) => void;
}

/** "men's clothing" → "Men's Clothing" (split on spaces, so the apostrophe isn't a word break). */
const toLabel = (category: string) =>
  category
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

/** Pure filter bar: category chips plus a Clear button when a filter is active. */
export function CategoryFilter({ categories, selected, onChange }: CategoryFilterProps) {
  return (
    <div role="group" aria-label="Filter by category" className="flex flex-wrap items-center gap-2">
      {categories.map((category) => {
        const isActive = category === selected;
        return (
          <button
            key={category}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(isActive ? null : category)}
            className={`rounded-full border px-3 py-1 text-sm transition ${
              isActive
                ? "border-gray-900 bg-gray-900 text-white"
                : "border-gray-300 bg-white text-gray-800 hover:border-gray-500"
            }`}
          >
            {toLabel(category)}
          </button>
        );
      })}

      {selected && (
        <button
          type="button"
          onClick={() => onChange(null)}
          className="px-2 py-1 text-sm text-gray-600 underline hover:text-gray-900"
        >
          Clear filter
        </button>
      )}
    </div>
  );
}
