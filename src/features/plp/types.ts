import type { Product } from "@/types/product";

/**
 * One cell of the product grid. A discriminated union so the grid can render
 * other kinds of items (e.g. rich content, added in step 6) without changes
 * to how products are drawn.
 */
export type GridItem = { kind: "product"; key: string; product: Product };
