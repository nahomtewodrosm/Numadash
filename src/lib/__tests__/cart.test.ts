import {
  addCartItem,
  cartItemCount,
} from "@/lib/cart";
import type { CartItem } from "@/types/catalog";

const item: CartItem = {
  productId: "rack-1",
  slug: "power-rack",
  name: "Power Rack",
  price: 50000,
  image: "/products/power-rack.jpg",
  quantity: 1,
  stock: 5,
  deliveryOptions: [],
};

describe("cart totals", () => {
  it("counts the total quantity across cart items", () => {
    expect(
      cartItemCount([
        item,
        { ...item, productId: "bench-1", quantity: 2 },
      ]),
    ).toBe(3);
  });

  it("updates the count when an existing item is added again", () => {
    const updated = addCartItem(
      addCartItem([], item),
      { ...item, quantity: 2 },
    );

    expect(updated).toHaveLength(1);
    expect(updated[0]?.quantity).toBe(3);
    expect(cartItemCount(updated)).toBe(3);
  });
});
