import type { RichContentSlot } from "@/features/rich-content/types";
import type { Product } from "@/types/product";

/**
 * One cell of the product grid. A discriminated union, so the grid draws
 * products and rich content without knowing which content types exist.
 */
export type GridItem =
  | { kind: "product"; key: string; product: Product }
  | { kind: "rich"; key: string; slot: RichContentSlot };
