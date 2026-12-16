import { getCategories } from "@/lib/fakestore";

// GET /api/categories → string[]
export async function GET() {
  return Response.json(await getCategories());
}
