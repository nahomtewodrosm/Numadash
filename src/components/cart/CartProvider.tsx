"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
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

function readCartItems(): CartItem[] {
  try {
    const stored = window.localStorage.getItem(CART_STORAGE_KEY);
    return stored ? parseCartSnapshot(stored) : [];
  } catch {
    return [];
  }
}

function parseCartSnapshot(snapshot: string): CartItem[] {
  try {
    return sanitizeStoredItems(JSON.parse(snapshot));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const hydrationTimer = window.setTimeout(() => {
      setItems((current) => (current.length ? current : readCartItems()));
      setHydrated(true);
    }, 0);

    const handleStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) setItems(readCartItems());
    };
    window.addEventListener("storage", handleStorage);
    return () => {
      window.clearTimeout(hydrationTimer);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage can be full or blocked. The cart still works for this session.
    }
  }, [items, hydrated]);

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
    setItems((current) => addCartItem(current, incoming));
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setItems((current) => updateCartQuantity(current, productId, quantity));
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((current) => current.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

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
