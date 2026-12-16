import { ProductListing } from "@/features/plp/ProductListing";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Products</h1>
      <ProductListing />
    </main>
  );
}
