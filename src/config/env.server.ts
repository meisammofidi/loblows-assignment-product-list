import "server-only";
import { requiredInt, requiredString } from "./env-helpers";

/** Server-only configuration. Importing this from a Client Component is a build error. */
export const serverEnv = {
  fakestoreApiUrl: requiredString("FAKESTORE_API_URL", process.env.FAKESTORE_API_URL),
  maxPageSize: requiredInt("API_MAX_PAGE_SIZE", process.env.API_MAX_PAGE_SIZE, { min: 1 }),
  /** Only applied in development; always 0 in production builds. */
  devDelayMs:
    process.env.NODE_ENV === "development"
      ? requiredInt("API_DEV_DELAY_MS", process.env.API_DEV_DELAY_MS)
      : 0,
} as const;
