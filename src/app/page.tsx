import { ProductGrid } from "@/features/plp/ProductGrid";
import type { GridItem } from "@/features/plp/types";
import { getAllProducts } from "@/lib/fakestore";

// TEMPORARY (step 3): renders the first 6 products from the server to check
// tiles and the responsive grid. Step 4 replaces this with <ProductListing />.
export default async function Home() {
  const products = (await getAllProducts()).slice(0, 6);
  const items: GridItem[] = products.map((product) => ({
    kind: "product",
    key: `product-${product.id}`,
    product,
  }));

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Products</h1>
      <ProductGrid items={items} />
    </main>
  );
}
