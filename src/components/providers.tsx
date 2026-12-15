"use client";

import { CartProvider } from "@/components/cart/CartProvider";
import { OfflineSupport } from "@/components/site/OfflineSupport";
import { LanguageProvider } from "@/components/site/LanguageProvider";
import { ToastProvider } from "@/components/ui/Toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <ToastProvider>
        <CartProvider>
          {children}
          <OfflineSupport />
        </CartProvider>
      </ToastProvider>
    </LanguageProvider>
  );
}
