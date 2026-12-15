import type { CartItem, DeliveryOption } from "@/types/catalog";

export const CART_STORAGE_KEY = "hif-cart-v1";

export function cartItemCount(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.quantity, 0);
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.price * item.quantity, 0);
}

export function addCartItem(
  items: CartItem[],
  incoming: CartItem,
): CartItem[] {
  const existing = items.find((item) => item.productId === incoming.productId);

  if (!existing) {
    return [
      ...items,
      {
        ...incoming,
        quantity: Math.min(
          Math.max(1, incoming.quantity),
          Math.max(1, incoming.stock),
        ),
      },
    ];
  }

  return items.map((item) =>
    item.productId === incoming.productId
      ? {
          ...item,
          quantity: Math.min(
            item.quantity + Math.max(1, incoming.quantity),
            Math.max(1, incoming.stock),
          ),
        }
      : item,
  );
}

export function updateCartQuantity(
  items: CartItem[],
  productId: string,
  quantity: number,
): CartItem[] {
  if (quantity <= 0) {
    return items.filter((item) => item.productId !== productId);
  }

  return items.map((item) =>
    item.productId === productId
      ? { ...item, quantity: Math.min(quantity, Math.max(1, item.stock)) }
      : item,
  );
}

export function deliveryOptionsFromCart(items: CartItem[]): DeliveryOption[] {
  const map = new Map<string, DeliveryOption>();

  for (const item of items) {
    for (const option of item.deliveryOptions ?? []) {
      const key = `${option.label}::${option.fee}`;
      if (!map.has(key)) map.set(key, option);
    }
  }

  if (map.size === 0) {
    map.set("pickup", {
      id: "pickup",
      label: "Pickup / arrange on Telegram",
      fee: 0,
      estimate: "We will confirm a pickup time on Telegram.",
    });
  }

  return Array.from(map.values());
}

export function findDeliveryOption(
  items: CartItem[],
  label: string,
): DeliveryOption | null {
  return (
    deliveryOptionsFromCart(items).find((option) => option.label === label) ??
    null
  );
}

export function cartTotals(
  items: CartItem[],
  deliveryFee: number,
): { subtotal: number; fee: number; total: number; count: number } {
  const subtotal = cartSubtotal(items);
  const fee = Math.max(0, deliveryFee);
  return {
    subtotal,
    fee,
    total: subtotal + fee,
    count: cartItemCount(items),
  };
}
