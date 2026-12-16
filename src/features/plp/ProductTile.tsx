import Image from "next/image";
import { publicEnv } from "@/config/env.public";
import type { Product } from "@/types/product";

const priceFormatter = new Intl.NumberFormat(publicEnv.locale, {
  style: "currency",
  currency: publicEnv.currency,
});

export interface ProductTileProps {
  product: Product;
  isAdded?: boolean;
  /** Load the image right away (for tiles visible on first paint). */
  eager?: boolean;
  onAddToCart?: (product: Product) => void;
}

/** Pure presentational tile: props in, markup out. */
export function ProductTile({ product, isAdded = false, eager = false, onAddToCart }: ProductTileProps) {
  const { title, image, price, rating } = product;

  return (
    <article className="flex h-full flex-col rounded-lg border border-gray-200 bg-white p-4 text-gray-900 shadow-sm">
      <div className="relative mb-3 aspect-square">
        <Image
          src={image}
          alt={title}
          fill
          loading={eager ? "eager" : "lazy"}
          sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
          className="object-contain"
        />
      </div>

      <h3 className="line-clamp-2 min-h-10 text-sm font-medium" title={title}>
        {title}
      </h3>

      <p
        className="mt-1 text-xs text-gray-600"
        aria-label={`Rated ${rating.rate} out of 5 from ${rating.count} reviews`}
      >
        <span className="text-amber-500" aria-hidden>
          ★
        </span>{" "}
        {rating.rate.toFixed(1)} <span className="text-gray-400">({rating.count})</span>
      </p>

      <p className="mt-auto pt-2 text-lg font-semibold">{priceFormatter.format(price)}</p>

      <button
        type="button"
        onClick={onAddToCart ? () => onAddToCart(product) : undefined}
        className="mt-3 rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-gray-700 disabled:bg-green-700"
        disabled={isAdded}
      >
        {isAdded ? "Added ✓" : "Add to Cart"}
      </button>
    </article>
  );
}
