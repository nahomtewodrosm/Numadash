"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import { useCart } from "@/components/cart/CartProvider";
import { useToast } from "@/components/ui/Toast";
import {
  ArrowRight,
  CheckIcon,
  MinusIcon,
  PlusIcon,
  TelegramIcon,
} from "@/components/ui/Icons";
import { formatETB } from "@/lib/format";
import { site } from "@/lib/site";
import type { Product } from "@/types/catalog";

export function AddToCart({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart } = useCart();
  const toast = useToast();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const soldOut = product.stock <= 0;
  const max = Math.max(1, product.stock);

  function add(thenGo = false) {
    if (soldOut) return;
    addToCart(product, quantity);
    setAdded(true);
    toast(`${product.name} × ${quantity} added to cart.`, "success");
    window.setTimeout(() => setAdded(false), 2000);
    if (thenGo) {
      router.push("/cart");
    }
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex h-12 items-center border border-line">
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            className="grid h-full w-10 place-items-center text-muted transition-colors hover:text-acid"
            aria-label="Decrease quantity"
          >
            <MinusIcon className="size-3.5" />
          </button>
          <span className="w-10 text-center font-mono text-sm text-ink">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.min(max, value + 1))}
            className="grid h-full w-10 place-items-center text-muted transition-colors hover:text-acid"
            aria-label="Increase quantity"
          >
            <PlusIcon className="size-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => add(false)}
          disabled={soldOut}
          className={clsx(
            "btn-acid h-12 flex-1 sm:flex-none",
            soldOut && "cursor-not-allowed opacity-40",
          )}
        >
          {added ? (
            <>
              <CheckIcon className="size-4" />
              Added to cart
            </>
          ) : soldOut ? (
            "Sold out"
          ) : (
            <>
              Add to cart — {formatETB(product.price * quantity)}
              <PlusIcon className="size-4" />
            </>
          )}
        </button>
      </div>

      <button
        type="button"
        onClick={() => add(true)}
        disabled={soldOut}
        className="btn-ghost mt-2 h-11 w-full disabled:cursor-not-allowed disabled:opacity-40"
      >
        Buy now — checkout
        <ArrowRight className="size-4" />
      </button>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] tracking-[0.1em] text-muted uppercase">
        <span>
          {soldOut
            ? "Restocking — message the workshop"
            : product.stock <= 5
              ? `Only ${product.stock} left in stock`
              : "In stock — ready to ship"}
        </span>
        <Link href="/cart" className="text-acid hover:underline">
          View cart
        </Link>
      </div>

      <div className="mt-6 border border-line bg-surface p-4">
        <p className="micro text-muted">Delivery options</p>
        <ul className="mt-3 space-y-2.5">
          {(product.deliveryOptions.length
            ? product.deliveryOptions
            : [
                {
                  id: "pickup",
                  label: "Pickup / arrange on Telegram",
                  fee: 0,
                  estimate: "We will confirm a pickup time on Telegram.",
                },
              ]
          ).map((option) => (
            <li
              key={`${option.label}-${option.fee}`}
              className="flex items-start justify-between gap-4 border-b border-line/60 pb-2.5 last:border-0 last:pb-0"
            >
              <div>
                <p className="text-xs text-ink-soft">{option.label}</p>
                <p className="mt-0.5 font-mono text-[8px] tracking-[0.08em] text-muted uppercase">
                  {option.estimate}
                </p>
              </div>
              <span className="shrink-0 font-mono text-[10px] text-acid">
                {option.fee > 0 ? formatETB(option.fee) : "Free"}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 font-mono text-[8px] leading-4 tracking-[0.08em] text-muted uppercase">
          Choose your option at checkout. Every order is confirmed by the
          admin on Telegram before dispatch.
        </p>
      </div>

      <a
        href={site.telegram}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex w-full items-center justify-center gap-2 border border-line py-3 font-mono text-[9px] tracking-[0.12em] text-ink-soft uppercase transition-colors hover:border-acid hover:text-acid"
      >
        <TelegramIcon className="size-3.5" />
        Ask about this piece on Telegram
      </a>
    </div>
  );
}
