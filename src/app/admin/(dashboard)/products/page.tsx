import type { Metadata } from "next";
import Link from "next/link";
import { ProductsManager } from "@/components/admin/ProductsManager";
import { getAllProducts } from "@/lib/products";
import type { Product } from "@/types/catalog";

export const metadata: Metadata = {
  title: "Products",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  let products: Product[] = [];
  let error = "";

  try {
    products = await getAllProducts();
  } catch (cause) {
    console.error("Could not load products", cause);
    error = "Could not load products from MongoDB. Check the database connection.";
  }

  if (error) {
    return (
      <div className="max-w-xl">
        <p className="micro text-danger">Products / offline</p>
        <h1 className="display mt-4 text-5xl">No rack data.</h1>
        <p className="mt-4 text-sm leading-6 text-muted">{error}</p>
        <Link href="/admin" className="btn-ghost mt-6">
          Back to overview
        </Link>
      </div>
    );
  }

  return <ProductsManager initialProducts={products} />;
}
