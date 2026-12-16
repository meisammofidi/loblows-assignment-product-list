import { formatCategory, formatMinRating, formatPriceRange } from "@/lib/format";
import {
  getPriceRange,
  getRatingOption,
  PRICE_RANGES,
  RATING_OPTIONS,
  SORT_OPTIONS,
  type FilterKey,
  type ProductQuery,
} from "@/lib/product-query";
import { ActiveFilters, type ActiveFilter } from "./ActiveFilters";
import { FilterChipGroup } from "./FilterChipGroup";
import { SelectField } from "./SelectField";

export interface ProductToolbarProps {
  query: ProductQuery;
  categories: readonly string[];
  /** Total matching products, or null while unknown (loading / error). */
  resultCount: number | null;
  onChange: (patch: Partial<ProductQuery>) => void;
  onRemoveFilter: (key: FilterKey) => void;
  onClearFilters: () => void;
  /** Grid setting: which row the banner follows. Omit to hide the control. */
  bannerRow?: {
    value: number;
    options: readonly number[];
    onChange: (row: number) => void;
  };
}

const priceOptions = PRICE_RANGES.map((range) => ({ value: range.value, label: formatPriceRange(range) }));
const ratingOptions = RATING_OPTIONS.map((option) => ({
  value: option.value,
  label: formatMinRating(option.min),
}));

/** Pure toolbar: filters, sort, applied filters and result count. All state comes in via props. */
export function ProductToolbar({
  query,
  categories,
  resultCount,
  onChange,
  onRemoveFilter,
  onClearFilters,
  bannerRow,
}: ProductToolbarProps) {
  const categoryOptions = categories.map((category) => ({
    value: category,
    label: formatCategory(category),
  }));

  const activeFilters: ActiveFilter<FilterKey>[] = [
    query.category && { key: "category" as const, label: formatCategory(query.category) },
    query.price && { key: "price" as const, label: formatPriceRange(getPriceRange(query.price)) },
    query.rating && { key: "rating" as const, label: formatMinRating(getRatingOption(query.rating).min) },
  ].filter((filter): filter is ActiveFilter<FilterKey> => Boolean(filter));

  return (
    <div className="mb-6 space-y-3 border-b border-gray-200 pb-4 md:sticky md:top-0 md:z-10 md:-mx-4 md:bg-background/95 md:px-4 md:pt-3 md:backdrop-blur">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <FilterChipGroup
          label="Category"
          options={categoryOptions}
          selected={query.category}
          onChange={(category) => onChange({ category })}
        />
        <div className="flex flex-wrap items-center gap-4">
          <SelectField
            label="Sort by"
            value={query.sort}
            options={SORT_OPTIONS}
            onChange={(sort) => onChange({ sort })}
          />
          {bannerRow && (
            <SelectField
              label="Banner after"
              value={String(bannerRow.value)}
              options={bannerRow.options.map((row) => ({ value: String(row), label: `Row ${row}` }))}
              onChange={(row) => bannerRow.onChange(Number(row))}
            />
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-x-8 gap-y-3">
        <FilterChipGroup
          label="Price"
          options={priceOptions}
          selected={query.price}
          onChange={(price) => onChange({ price })}
        />
        <FilterChipGroup
          label="Rating"
          options={ratingOptions}
          selected={query.rating}
          onChange={(rating) => onChange({ rating })}
        />
      </div>

      <div className="flex min-h-8 flex-wrap items-center justify-between gap-3">
        <ActiveFilters filters={activeFilters} onRemove={onRemoveFilter} onClearAll={onClearFilters} />
        {resultCount !== null && (
          <p className="ml-auto text-sm text-gray-500" aria-live="polite">
            {resultCount} {resultCount === 1 ? "result" : "results"}
          </p>
        )}
      </div>
    </div>
  );
}
