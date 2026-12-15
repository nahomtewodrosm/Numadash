"use client";

import { CartProvider } from "@/components/cart/CartProvider";
import { OfflineSupport } from "@/components/site/OfflineSupport";
import { LanguageProvider } from "@/components/site/LanguageProvider";
import { InstallPrompt } from "@/components/site/InstallPrompt";
import { ToastProvider } from "@/components/ui/Toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <ToastProvider>
        <CartProvider>
          {children}
          <OfflineSupport />
          <InstallPrompt />
        </CartProvider>
      </ToastProvider>
    </LanguageProvider>
  );
}
