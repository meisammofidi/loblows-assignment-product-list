import type { ReactNode } from "react";
import type { Product } from "@/types/product";
import { GRID_CLASS } from "./gridLayout";
import { ProductTile } from "./ProductTile";
import type { GridItem } from "./types";

export interface ProductGridProps {
  items: GridItem[];
  /** Lets the container decide how a product tile is wired (cart state, etc.). */
  renderProduct?: (product: Product) => ReactNode;
}

const defaultRenderProduct = (product: Product) => <ProductTile product={product} />;

/**
 * Pure layout component: draws a list of GridItems. It knows nothing about
 * fetching, filtering or where items are placed. That is decided upstream.
 */
export function ProductGrid({ items, renderProduct = defaultRenderProduct }: ProductGridProps) {
  return (
    <ul className={GRID_CLASS}>
      {items.map((item) => (
        <li key={item.key}>{renderProduct(item.product)}</li>
      ))}
    </ul>
  );
}
