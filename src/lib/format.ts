import { publicEnv } from "@/config/env.public";
import type { PriceRange } from "./product-query";

const priceFormatter = new Intl.NumberFormat(publicEnv.locale, {
  style: "currency",
  currency: publicEnv.currency,
});

const wholePriceFormatter = new Intl.NumberFormat(publicEnv.locale, {
  style: "currency",
  currency: publicEnv.currency,
  maximumFractionDigits: 0,
});

export const formatPrice = (value: number) => priceFormatter.format(value);

/** "Under $25", "$25 – $100", "$100+" in the configured locale and currency. */
export function formatPriceRange({ min, max }: PriceRange): string {
  const whole = (value: number) => wholePriceFormatter.format(value);
  if (min === null) return `Under ${whole(max)}`;
  if (max === null) return `${whole(min)}+`;
  return `${whole(min)} – ${whole(max)}`;
}

export const formatMinRating = (min: number) => `${min}★ & up`;

/** "men's clothing" → "Men's Clothing" (split on spaces, so the apostrophe isn't a word break). */
export const formatCategory = (category: string) =>
  category
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
