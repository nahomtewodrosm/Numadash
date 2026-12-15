import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "Your cart",
  description: "Review your gym equipment and submit an order.",
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return <CartView />;
}
