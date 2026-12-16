import type { NextRequest } from "next/server";
import { publicEnv } from "@/config/env.public";
import { serverEnv } from "@/config/env.server";
import { getAllProducts } from "@/lib/fakestore";
import { paginate } from "@/lib/paginate";
import { applyProductQuery } from "@/lib/product-filters";
import { parseProductQuery } from "@/lib/product-query";
import type { ProductPage } from "@/types/product";

const DEFAULT_LIMIT = publicEnv.productsPageSize;
const MAX_LIMIT = serverEnv.maxPageSize;
/** Artificial latency (dev only) so loading states are visible in the demo. */
const DEV_DELAY_MS = serverEnv.devDelayMs;

function toInt(value: string | null, fallback: number): number {
  const n = Number.parseInt(value ?? "", 10);
  return Number.isFinite(n) ? n : fallback;
}

// GET /api/products?category=electronics&price=100-plus&rating=4&sort=price-asc&offset=0&limit=6
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const query = parseProductQuery(params);
  const offset = Math.max(0, toInt(params.get("offset"), 0));
  const limit = Math.min(MAX_LIMIT, Math.max(1, toInt(params.get("limit"), DEFAULT_LIMIT)));

  // Filter + sort the whole catalogue first, then page it.
  const matching = applyProductQuery(await getAllProducts(), query);

  if (DEV_DELAY_MS) await new Promise((r) => setTimeout(r, DEV_DELAY_MS));

  const page: ProductPage = paginate(matching, offset, limit);
  return Response.json(page);
}
