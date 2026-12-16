export interface ChipOption<T extends string> {
  value: T;
  label: string;
}

export interface FilterChipGroupProps<T extends string> {
  label: string;
  options: readonly ChipOption<T>[];
  selected: T | null;
  /** Called with the new value, or null when the active chip is clicked again. */
  onChange: (value: T | null) => void;
}

/** Pure, reusable single-select chip group (category, price, rating). */
export function FilterChipGroup<T extends string>({
  label,
  options,
  selected,
  onChange,
}: FilterChipGroupProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </span>
      {options.map((option) => {
        const isActive = option.value === selected;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(isActive ? null : option.value)}
            className={`rounded-full border px-3 py-1 text-sm transition ${
              isActive
                ? "border-gray-900 bg-gray-900 text-white"
                : "border-gray-300 bg-white text-gray-800 hover:border-gray-500"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
