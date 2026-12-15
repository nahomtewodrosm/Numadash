"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  addCartItem,
  cartItemCount,
  cartSubtotal,
  CART_STORAGE_KEY,
  updateCartQuantity,
} from "@/lib/cart";
import type { CartItem, Product } from "@/types/catalog";

interface CartContextValue {
  items: CartItem[];
  hydrated: boolean;
  count: number;
  subtotal: number;
  addToCart: (product: Product, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function sanitizeStoredItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is CartItem => {
      if (!item || typeof item !== "object") return false;
      const candidate = item as Partial<CartItem>;
      return (
        typeof candidate.productId === "string" &&
        typeof candidate.name === "string" &&
        typeof candidate.price === "number" &&
        typeof candidate.quantity === "number"
      );
    })
    .map((item) => ({
      ...item,
      quantity: Math.max(1, Math.floor(item.quantity)),
      stock: Math.max(0, Math.floor(item.stock ?? 0)),
      deliveryOptions: Array.isArray(item.deliveryOptions)
        ? item.deliveryOptions
        : [],
      image: item.image ?? "",
      slug: item.slug ?? "",
    }));
}

const cartListeners = new Set<() => void>();
const subscribeCart = (listener: () => void) => {
  cartListeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === CART_STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    cartListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};

const getCartSnapshot = () => {
  if (typeof window === "undefined") return "[]";
  return window.localStorage.getItem(CART_STORAGE_KEY) ?? "[]";
};

const getServerCartSnapshot = () => "[]";
const subscribeHydration = () => () => {};

function writeCartItems(items: CartItem[]) {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage can be full or blocked. The cart still works for this session.
  }
  cartListeners.forEach((listener) => listener());
}

function parseCartSnapshot(snapshot: string): CartItem[] {
  try {
    return sanitizeStoredItems(JSON.parse(snapshot));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const stored = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getServerCartSnapshot,
  );
  const items = parseCartSnapshot(stored);
  const hydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false,
  );

  const addToCart = useCallback((product: Product, quantity = 1) => {
    const incoming: CartItem = {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0] ?? "",
      quantity,
      stock: product.stock,
      deliveryOptions: product.deliveryOptions,
    };
    writeCartItems(addCartItem(parseCartSnapshot(getCartSnapshot()), incoming));
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    writeCartItems(
      updateCartQuantity(
        parseCartSnapshot(getCartSnapshot()),
        productId,
        quantity,
      ),
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    writeCartItems(
      parseCartSnapshot(getCartSnapshot()).filter(
        (item) => item.productId !== productId,
      ),
    );
  }, []);

  const clearCart = useCallback(() => writeCartItems([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      hydrated,
      count: cartItemCount(items),
      subtotal: cartSubtotal(items),
      addToCart,
      setQuantity,
      removeItem,
      clearCart,
    }),
    [items, hydrated, addToCart, setQuantity, removeItem, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
}
