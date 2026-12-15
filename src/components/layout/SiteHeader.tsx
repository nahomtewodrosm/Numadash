"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { LogoLockup } from "@/components/layout/Logo";
import { useCart } from "@/components/cart/CartProvider";
import {
  ArrowUpRight,
  CartIcon,
  CloseIcon,
  MenuIcon,
  TelegramIcon,
  TikTokIcon,
} from "@/components/ui/Icons";
import { site } from "@/lib/site";
import { LanguageToggle } from "@/components/site/LanguageToggle";

const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/#collection", label: "Collection" },
  { href: "/#about", label: "Workshop" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { count, hydrated } = useCart();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-paper/80 backdrop-blur-xl">
      <div className="container-page flex h-[72px] items-center justify-between gap-4">
        <LogoLockup />

        <nav
          className="hidden items-center gap-6 lg:flex xl:gap-8"
          aria-label="Primary"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={clsx(
                "group inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] uppercase transition-colors",
                pathname === link.href
                  ? "text-acid"
                  : "text-ink-soft hover:text-acid",
              )}
            >
              <span className="text-acid/60 transition-colors group-hover:text-acid">
                .
              </span>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <LanguageToggle />
          <div className="hidden items-center gap-1 md:flex">
            <a
              href={site.telegram}
              target="_blank"
              rel="noreferrer"
              aria-label="Habesha Iron on Telegram"
              className="grid size-9 place-items-center rounded-full border border-transparent text-muted transition-colors hover:border-line hover:text-acid"
            >
              <TelegramIcon className="size-4" />
            </a>
            <a
              href={site.tiktok}
              target="_blank"
              rel="noreferrer"
              aria-label="Habesha Iron on TikTok"
              className="grid size-9 place-items-center rounded-full border border-transparent text-muted transition-colors hover:border-line hover:text-acid"
            >
              <TikTokIcon className="size-4" />
            </a>
          </div>

          <span className="hidden h-5 w-px bg-line md:block" />

          <Link
            href="/cart"
            className="relative inline-flex h-9 items-center gap-2 rounded-full border border-line px-3 font-mono text-[9px] tracking-[0.14em] text-ink-soft transition-colors hover:border-acid/60 hover:text-acid"
            aria-label={`Cart with ${hydrated ? count : 0} items`}
          >
            <CartIcon className="size-4" />
            <span className="hidden sm:inline">CART</span>
            <span className="text-acid">[{hydrated ? count : 0}]</span>
          </Link>

          <Link
            href="/admin"
            className="admin-link hidden h-9 items-center rounded-full border border-line px-3 font-mono text-[9px] tracking-[0.14em] text-muted transition-colors hover:border-acid/60 hover:text-acid sm:inline-flex"
          >
            ADMIN
          </Link>

          <Link
            href="/shop"
            className="hidden h-9 items-center gap-2 rounded-full bg-acid px-4 font-mono text-[9px] font-semibold tracking-[0.14em] text-acid-ink transition-colors hover:bg-acid-strong sm:inline-flex"
          >
            SHOP
            <ArrowUpRight className="size-3.5" />
          </Link>

          <button
            type="button"
            className="grid size-9 place-items-center rounded-full border border-line text-ink transition-colors hover:border-acid hover:text-acid lg:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? (
              <CloseIcon className="size-4" />
            ) : (
              <MenuIcon className="size-4" />
            )}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-nav"
          className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-line bg-paper lg:hidden"
        >
          <div className="container-page py-6">
            <nav className="flex flex-col" aria-label="Mobile">
              {NAV_LINKS.map((link, index) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between border-b border-line/70 py-4 text-lg font-medium tracking-[-0.01em] last:border-0"
                >
                  {link.label}
                  <span className="font-mono text-[9px] tracking-[0.14em] text-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </Link>
              ))}
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between border-b border-line/70 py-4 text-lg font-medium"
              >
                Admin dashboard
                <span className="font-mono text-[9px] tracking-[0.14em] text-acid">
                  SECURE
                </span>
              </Link>
            </nav>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <a
                href={site.telegram}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost h-10 flex-1"
              >
                <TelegramIcon className="size-4" />
                Telegram
              </a>
              <a
                href={site.tiktok}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost h-10 flex-1"
              >
                <TikTokIcon className="size-4" />
                TikTok
              </a>
            </div>

            <Link
              href="/shop"
              onClick={() => setOpen(false)}
              className="btn-acid mt-3 w-full"
            >
              Enter the shop
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
