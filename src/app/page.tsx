import { Suspense } from "react";
import { ProductListing } from "@/features/plp/ProductListing";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Products</h1>
      {/* ProductListing reads the URL (useSearchParams), so it needs a Suspense
          boundary to keep the rest of the page prerenderable. */}
      {/* TODO step 7: use the grid skeleton as the fallback. */}
      <Suspense fallback={<p className="text-gray-500">Loading products…</p>}>
        <ProductListing />
      </Suspense>
    </main>
  );
}
