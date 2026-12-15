import type { Metadata } from "next";
import Link from "next/link";
import { OrdersManager } from "@/components/admin/OrdersManager";
import { getOrders } from "@/lib/orders";
import type { Order } from "@/types/catalog";

export const metadata: Metadata = {
  title: "Orders",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  let orders: Order[] = [];
  let error = "";

  try {
    orders = await getOrders();
  } catch (cause) {
    console.error("Could not load orders", cause);
    error = "Could not load orders from MongoDB. Check the database connection.";
  }

  if (error) {
    return (
      <div className="max-w-xl">
        <p className="micro text-danger">Orders / offline</p>
        <h1 className="display mt-4 text-5xl">No order data.</h1>
        <p className="mt-4 text-sm leading-6 text-muted">{error}</p>
        <Link href="/admin" className="btn-ghost mt-6">
          Back to overview
        </Link>
      </div>
    );
  }

  return <OrdersManager initialOrders={orders} />;
}
