import type { GridItem } from "@/features/plp/types";
import type { Product } from "@/types/product";
import type { RichContentSlot } from "./types";

/**
 * Pure function that merges products and configured rich content into one list of grid cells.
 *
 * - A slot with `afterRow: n` goes after `n * columns` products, so it lands
 *   after row n at every screen width.
 * - If there aren't enough products yet, the slot waits for more pages.
 * - Once the list is complete (`isComplete`) and it's still too short (e.g. a
 *   small category), the slot is appended at the end instead of disappearing.
 * - No products → no cells (the empty state is shown instead).
 */
export function buildGridItems(
  products: readonly Product[],
  slots: readonly RichContentSlot[],
  columns: number,
  isComplete: boolean,
): GridItem[] {
  if (products.length === 0) return [];

  const positioned = slots
    .map((slot) => ({ slot, at: Math.max(0, Math.floor(slot.afterRow)) * columns }))
    .sort((a, b) => a.at - b.at); // stable: equal positions keep config order

  const items: GridItem[] = [];
  let next = 0;
  const pushSlot = () => {
    const { slot } = positioned[next++];
    items.push({ kind: "rich", key: `rich-${slot.id}`, slot });
  };

  products.forEach((product, index) => {
    while (next < positioned.length && positioned[next].at <= index) pushSlot();
    items.push({ kind: "product", key: `product-${product.id}`, product });
  });

  // Slots right after the last product, or past the end of a complete list.
  while (next < positioned.length && (positioned[next].at === products.length || isComplete)) {
    pushSlot();
  }

  return items;
}
