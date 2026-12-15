"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import clsx from "clsx";
import { LogoLockup, LogoMark } from "@/components/layout/Logo";
import { useToast } from "@/components/ui/Toast";
import {
  ArrowUpRight,
  BoxIcon,
  GridIcon,
  LogoutIcon,
  MessageIcon,
  ReceiptIcon,
  SettingsIcon,
  CloseIcon,
  MenuIcon,
} from "@/components/ui/Icons";
import { LanguageToggle } from "@/components/site/LanguageToggle";

const NAV = [
  { href: "/admin", label: "Overview", icon: GridIcon, exact: true },
  { href: "/admin/products", label: "Products", icon: BoxIcon },
  { href: "/admin/orders", label: "Orders", icon: ReceiptIcon },
  { href: "/admin/messages", label: "Messages", icon: MessageIcon },
  { href: "/admin/settings", label: "Settings", icon: SettingsIcon },
];

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({
  email,
  children,
}: {
  email: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  async function signOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast("Signed out of the dashboard.", "info");
      router.replace("/admin/login");
      router.refresh();
    } catch {
      toast("Could not sign out. Try again.", "error");
      setSigningOut(false);
    }
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3 px-5 py-5">
        <LogoLockup compact />
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="grid size-8 place-items-center rounded-full border border-line text-muted transition-colors hover:text-acid lg:hidden"
          aria-label="Close menu"
        >
          <CloseIcon className="size-4" />
        </button>
      </div>

      <div className="mx-5 border-y border-line py-3">
        <p className="micro text-muted">Signed in as</p>
        <p className="mt-1.5 truncate font-mono text-[10px] text-acid">{email}</p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin">
        <p className="micro px-2 pb-2 text-muted">Workshop</p>
        {NAV.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              data-active={isActive(pathname, item.href, item.exact)}
              className="admin-nav-link"
            >
              <span className="inline-flex items-center gap-2.5">
                <Icon className="size-4" />
                {item.label}
              </span>
              <span className="font-mono text-[8px] opacity-60">/</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-line p-3">
        <Link
          href="/"
          target="_blank"
          onClick={() => setOpen(false)}
          className="admin-nav-link"
        >
          <span className="inline-flex items-center gap-2.5">
            <ArrowUpRight className="size-4" />
            View website
          </span>
        </Link>
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="admin-nav-link w-full hover:!text-danger disabled:opacity-50"
        >
          <span className="inline-flex items-center gap-2.5">
            <LogoutIcon className="size-4" />
            {signingOut ? "Signing out…" : "Sign out"}
          </span>
        </button>
        <div className="mt-3 flex items-center justify-between px-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[7px] tracking-[0.14em] text-muted uppercase">
            <span className="size-1 rounded-full bg-acid pulse-dot" />
            Live data
          </span>
          <span className="font-mono text-[7px] tracking-[0.14em] text-muted uppercase">
            v1.0
          </span>
        </div>
        <div className="mt-2 px-2">
          <LanguageToggle />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] border-r border-line bg-surface/40 lg:block">
        {sidebar}
      </aside>

      <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-4 border-b border-line bg-paper/90 px-4 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="grid size-9 place-items-center rounded-full border border-line text-ink-soft transition-colors hover:border-acid hover:text-acid"
            aria-label="Open admin menu"
          >
            <MenuIcon className="size-4" />
          </button>
          <LogoMark className="size-8" />
          <span className="font-mono text-[9px] tracking-[0.14em] text-muted uppercase">
            Admin
          </span>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-[8px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-acid"
        >
          Site
          <ArrowUpRight className="size-3" />
        </Link>
        <LanguageToggle />
      </header>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-label="Close admin menu"
          />
          <div className="absolute inset-y-0 left-0 w-[280px] border-r border-line bg-paper">
            {sidebar}
          </div>
        </div>
      ) : null}

      <main className="lg:pl-[260px]">
        <div
          className={clsx(
            "mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10",
          )}
        >
          {children}
        </div>
      </main>
    </div>
  );
}
