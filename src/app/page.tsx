import { Suspense } from "react";
import { ProductListing } from "@/features/plp/ProductListing";
import { GridSkeleton } from "@/features/plp/states/GridSkeleton";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Products</h1>
      {/* ProductListing reads the URL (useSearchParams), so it needs a Suspense
          boundary to keep the rest of the page prerenderable. */}
      <Suspense fallback={<GridSkeleton />}>
        <ProductListing />
      </Suspense>
    </main>
  );
}
