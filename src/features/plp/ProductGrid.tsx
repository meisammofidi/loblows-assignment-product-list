import type { ReactNode } from "react";
import { RichContent } from "@/features/rich-content/registry";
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
 * fetching, filtering, which content types exist, or where they are placed.
 * That is decided upstream (see buildGridItems).
 */
export function ProductGrid({ items, renderProduct = defaultRenderProduct }: ProductGridProps) {
  return (
    <ul className={GRID_CLASS}>
      {items.map((item) =>
        item.kind === "product" ? (
          <li key={item.key}>{renderProduct(item.product)}</li>
        ) : (
          <li key={item.key} className="col-span-full">
            <RichContent slot={item.slot} />
          </li>
        ),
      )}
    </ul>
  );
}
