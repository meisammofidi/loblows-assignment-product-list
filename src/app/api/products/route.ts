import type { NextRequest } from "next/server";
import { getAllProducts } from "@/lib/fakestore";
import { paginate } from "@/lib/paginate";
import type { ProductPage } from "@/types/product";

const DEFAULT_LIMIT = 6;
const MAX_LIMIT = 50;
/** Small artificial latency in dev so loading states are visible in the demo. */
const DEV_DELAY_MS = process.env.NODE_ENV === "development" ? 400 : 0;

function toInt(value: string | null, fallback: number): number {
  const n = Number.parseInt(value ?? "", 10);
  return Number.isFinite(n) ? n : fallback;
}

// GET /api/products?category=electronics&offset=0&limit=6
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const category = params.get("category");
  const offset = Math.max(0, toInt(params.get("offset"), 0));
  const limit = Math.min(MAX_LIMIT, Math.max(1, toInt(params.get("limit"), DEFAULT_LIMIT)));

  const all = await getAllProducts();
  const matching = category ? all.filter((p) => p.category === category) : all;

  if (DEV_DELAY_MS) await new Promise((r) => setTimeout(r, DEV_DELAY_MS));

  const page: ProductPage = paginate(matching, offset, limit);
  return Response.json(page);
}
