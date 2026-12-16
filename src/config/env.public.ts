import { requiredInt, requiredString } from "./env-helpers";

/**
 * Public configuration, safe for the browser.
 * Each NEXT_PUBLIC_* variable must be read with its full literal name so
 * Next.js can inline it at build time.
 */
export const publicEnv = {
  productsPageSize: requiredInt(
    "NEXT_PUBLIC_PRODUCTS_PAGE_SIZE",
    process.env.NEXT_PUBLIC_PRODUCTS_PAGE_SIZE,
    { min: 1 },
  ),
  locale: requiredString("NEXT_PUBLIC_LOCALE", process.env.NEXT_PUBLIC_LOCALE),
  currency: requiredString("NEXT_PUBLIC_CURRENCY", process.env.NEXT_PUBLIC_CURRENCY),
} as const;
