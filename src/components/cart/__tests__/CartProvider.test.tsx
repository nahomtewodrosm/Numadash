import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CartProvider, useCart } from "@/components/cart/CartProvider";
import type { Product } from "@/types/catalog";

const product: Product = {
  id: "rack-1",
  slug: "power-rack",
  name: "Power Rack",
  category: "Strength",
  description: "Commercial power rack",
  price: 50000,
  compareAtPrice: null,
  images: [],
  stock: 5,
  deliveryOptions: [],
  specs: [],
  featured: true,
  active: true,
  createdAt: "",
  updatedAt: "",
};

function CartProbe() {
  const { addToCart, count, items } = useCart();
  return (
    <>
      <output data-testid="cart-count">{count}</output>
      <output data-testid="cart-item">
        {items.some((item) => item.productId === product.id)
          ? "Added to cart"
          : "Add"}
      </output>
      <button type="button" onClick={() => addToCart(product)}>
        Add product
      </button>
    </>
  );
}

describe("CartProvider", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("updates the count and added state without a refresh", async () => {
    const user = userEvent.setup();
    render(
      <CartProvider>
        <CartProbe />
      </CartProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Add product" }));

    expect(screen.getByTestId("cart-count")).toHaveTextContent("1");
    expect(screen.getByTestId("cart-item")).toHaveTextContent("Added to cart");
  });
});
