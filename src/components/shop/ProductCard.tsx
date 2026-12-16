/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import clsx from "clsx";
import { useCart } from "@/components/cart/CartProvider";
import { useToast } from "@/components/ui/Toast";
import { ArrowUpRight, CheckIcon, PlusIcon } from "@/components/ui/Icons";
import { formatETB } from "@/lib/format";
import type { Product } from "@/types/catalog";

export function ProductCard({
  product,
  index = 0,
  className,
}: {
  product: Product;
  index?: number;
  className?: string;
}) {
  const { addToCart, items } = useCart();
  const toast = useToast();
  const added = items.some((item) => item.productId === product.id);
  const soldOut = product.stock <= 0;

  function handleAdd() {
    if (soldOut) return;
    addToCart(product, 1);
    toast(`${product.name} added to your cart.`, "success");
  }

  return (
    <article
      className={clsx(
        "group flex flex-col border border-line bg-surface transition-colors duration-500 hover:border-acid/40",
        className,
      )}
    >
      <Link
        href={`/shop/${product.slug}`}
        className="block focus-visible:outline-offset-4"
        aria-label={`View ${product.name}`}
      >
        <div className="product-media aspect-[4/5]">
          {product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_40%,rgba(200,255,0,0.14),transparent_60%)]">
              <span className="display text-6xl text-stroke-acid">HI</span>
            </div>
          )}

          <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 border border-line bg-paper/70 px-2.5 py-1 font-mono text-[8px] tracking-[0.14em] text-ink-soft uppercase backdrop-blur-md">
            <span className="size-1 rounded-full bg-acid" />
            {product.category}
          </span>

          <span className="absolute top-3 right-3 z-10 font-mono text-[9px] tracking-[0.12em] text-ink-soft/70">
            [0{index + 1}]
          </span>

          {product.compareAtPrice ? (
            <span className="absolute bottom-3 left-3 z-10 bg-acid px-2.5 py-1 font-mono text-[8px] font-semibold tracking-[0.12em] text-acid-ink uppercase">
              Save {formatETB(product.compareAtPrice - product.price)}
            </span>
          ) : null}

          <span className="absolute right-3 bottom-3 z-10 grid size-9 place-items-center rounded-full border border-line bg-paper/65 text-ink-soft opacity-0 backdrop-blur-md transition-all duration-500 group-hover:border-acid group-hover:text-acid group-hover:opacity-100">
            <ArrowUpRight className="size-4" />
          </span>
        </div>

        <div className="px-4 pt-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="display text-[clamp(1.35rem,2.2vw,1.8rem)] leading-[0.95] transition-colors group-hover:text-acid">
              {product.name}
            </h3>
            {product.featured ? (
              <span className="mt-1 shrink-0 font-mono text-[8px] tracking-[0.12em] text-acid uppercase">
                New
              </span>
            ) : null}
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-[12px] tracking-[0.04em] text-acid">
              {formatETB(product.price)}
            </span>
            {product.compareAtPrice ? (
              <span className="font-mono text-[9px] text-muted line-through">
                {formatETB(product.compareAtPrice)}
              </span>
            ) : null}
          </div>
        </div>
      </Link>

      <div className="mt-auto flex items-center justify-between gap-3 px-4 pt-3 pb-4">
        <span
          className={clsx(
            "font-mono text-[8px] tracking-[0.12em] uppercase",
            soldOut
              ? "text-danger"
              : product.stock <= 5
                ? "text-[#ffd352]"
                : "text-muted",
          )}
        >
          {soldOut
            ? "Sold out"
            : product.stock <= 5
              ? `Only ${product.stock} left`
              : "In stock"}
        </span>

        <button
          type="button"
          onClick={handleAdd}
          disabled={soldOut}
          className={clsx(
            "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 font-mono text-[8px] tracking-[0.14em] uppercase transition-colors",
            soldOut
              ? "cursor-not-allowed border-line text-muted"
              : added
                ? "border-acid bg-acid text-acid-ink"
                : "border-line text-ink-soft hover:border-acid hover:bg-acid hover:text-acid-ink",
          )}
        >
          {added ? (
            <CheckIcon className="size-3" />
          ) : (
            <PlusIcon className="size-3" />
          )}
          {soldOut ? "Out" : added ? "Added to cart" : "Add"}
        </button>
      </div>
    </article>
  );
}
