/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import {
  ArrowUpRight,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "@/components/ui/Icons";
import { formatETB } from "@/lib/format";
import type { Product } from "@/types/catalog";

export function ProductsManager({ initialProducts }: { initialProducts: Product[] }) {
  const router = useRouter();
  const toast = useToast();
  const [products, setProducts] = useState(initialProducts);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const categories = useMemo(
    () =>
      Array.from(new Set(products.map((product) => product.category))).sort(),
    [products],
  );

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return products.filter((product) => {
      if (category && product.category !== category) return false;
      if (!search) return true;
      return `${product.name} ${product.category} ${product.slug}`
        .toLowerCase()
        .includes(search);
    });
  }, [products, query, category]);

  async function remove(product: Product) {
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) {
      return;
    }
    setDeletingId(product.id);
    try {
      const response = await fetch(`/api/products/${product.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        toast(payload.error ?? "Could not delete the product.", "error");
        return;
      }
      setProducts((current) =>
        current.filter((item) => item.id !== product.id),
      );
      toast(`${product.name} deleted.`, "success");
      router.refresh();
    } catch {
      toast("Network error. Please try again.", "error");
    } finally {
      setDeletingId("");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="micro flex items-center gap-2 text-acid">
            <span className="size-1.5 rounded-full bg-acid" />
            Catalogue / {String(products.length).padStart(2, "0")}
          </p>
          <h1 className="display mt-4 text-[clamp(2.9rem,6.5vw,5.2rem)] leading-[0.75]">
            The rack<span className="text-acid">.</span>
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/shop" target="_blank" className="btn-ghost h-10">
            View shop
            <ArrowUpRight className="size-3.5" />
          </Link>
          <Link href="/admin/products/new" className="btn-acid h-10">
            <PlusIcon className="size-4" />
            New product
          </Link>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 border-y border-line py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <label htmlFor="product-search" className="sr-only">
            Search products
          </label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted" />
          <input
            id="product-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products…"
            className="field h-9 rounded-full py-0 pr-3 pl-9 text-xs"
          />
        </div>

        <div className="hide-scrollbar flex items-center gap-1.5 overflow-x-auto">
          <button
            type="button"
            className="chip shrink-0"
            data-active={!category}
            onClick={() => setCategory("")}
          >
            All
          </button>
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className="chip shrink-0"
              data-active={category === item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 border border-dashed border-line-strong p-10 text-center">
          <p className="display text-3xl">Nothing on the rack.</p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
            {products.length === 0
              ? "Add the first product to put equipment on the shop floor."
              : "No product matches that search or category."}
          </p>
          <Link href="/admin/products/new" className="btn-acid mt-5">
            <PlusIcon className="size-4" />
            Add a product
          </Link>
        </div>
      ) : (
        <div className="mt-6 border border-line bg-surface">
          <div className="hidden grid-cols-[minmax(0,2.4fr)_0.9fr_0.8fr_0.7fr_auto] gap-4 border-b border-line px-4 py-2.5 lg:grid">
            {["Product", "Category", "Price", "Stock", ""].map((label) => (
              <span
                key={label}
                className="font-mono text-[8px] tracking-[0.12em] text-muted uppercase"
              >
                {label}
              </span>
            ))}
          </div>

          {filtered.map((product) => (
            <div
              key={product.id}
              className="table-row grid gap-3 px-4 py-3.5 lg:grid-cols-[minmax(0,2.4fr)_0.9fr_0.8fr_0.7fr_auto] lg:items-center lg:gap-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="size-12 shrink-0 overflow-hidden border border-line bg-paper-deep">
                  {product.images[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-full w-full object-cover grayscale"
                    />
                  ) : (
                    <span className="grid h-full w-full place-items-center font-display text-lg text-stroke-acid">
                      HI
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <Link
                    href={`/admin/products/${product.id}/edit`}
                    className="display block truncate text-lg leading-tight transition-colors hover:text-acid"
                  >
                    {product.name}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[8px] tracking-[0.06em] text-muted uppercase">
                      {product.slug}
                    </span>
                    {product.featured ? (
                      <span className="rounded-full border border-acid/40 bg-acid-soft px-1.5 py-0.5 font-mono text-[7px] tracking-[0.08em] text-acid uppercase">
                        Featured
                      </span>
                    ) : null}
                    <span
                      className={`rounded-full border px-1.5 py-0.5 font-mono text-[7px] tracking-[0.08em] uppercase ${
                        product.active
                          ? "border-success/40 bg-success/10 text-success"
                          : "border-line text-muted"
                      }`}
                    >
                      {product.active ? "Live" : "Draft"}
                    </span>
                  </div>
                </div>
              </div>

              <span className="font-mono text-[9px] tracking-[0.08em] text-muted uppercase">
                {product.category}
              </span>

              <span className="font-mono text-xs text-acid">
                {formatETB(product.price)}
              </span>

              <span
                className={`font-mono text-[10px] uppercase ${
                  product.stock <= 0
                    ? "text-danger"
                    : product.stock <= 5
                      ? "text-[#ffd352]"
                      : "text-ink-soft"
                }`}
              >
                {product.stock} left
              </span>

              <div className="flex items-center justify-end gap-1">
                <Link
                  href={`/shop/${product.slug}`}
                  target="_blank"
                  className="grid size-8 place-items-center rounded-full border border-line text-muted transition-colors hover:border-acid hover:text-acid"
                  aria-label={`View ${product.name} on the shop`}
                >
                  <ArrowUpRight className="size-3.5" />
                </Link>
                <Link
                  href={`/admin/products/${product.id}/edit`}
                  className="inline-flex h-8 items-center rounded-full border border-line px-3 font-mono text-[8px] tracking-[0.12em] text-ink-soft uppercase transition-colors hover:border-acid hover:text-acid"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => remove(product)}
                  disabled={deletingId === product.id}
                  className="grid size-8 place-items-center rounded-full border border-transparent text-muted transition-colors hover:border-danger/40 hover:text-danger disabled:opacity-40"
                  aria-label={`Delete ${product.name}`}
                >
                  <TrashIcon className="size-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="mt-5 font-mono text-[8px] leading-4 tracking-[0.1em] text-muted uppercase">
        Deleting a product removes it from the shop. Existing orders keep a
        snapshot of what was bought.
      </p>
    </div>
  );
}
