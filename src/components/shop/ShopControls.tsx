"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import { SearchIcon } from "@/components/ui/Icons";

export function ShopControls({
  categories,
  initialCategory,
  initialSort,
  initialQuery,
  total,
}: {
  categories: string[];
  initialCategory: string;
  initialSort: string;
  initialQuery: string;
  total: number;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  function push(next: {
    category?: string;
    sort?: string;
    q?: string;
  }) {
    const params = new URLSearchParams();
    const category = next.category ?? initialCategory;
    const sort = next.sort ?? initialSort;
    const search = next.q ?? query;

    if (category) params.set("category", category);
    if (sort && sort !== "newest") params.set("sort", sort);
    if (search.trim()) params.set("q", search.trim());

    router.push(`/shop${params.toString() ? `?${params.toString()}` : ""}`);
  }

  return (
    <div className="mt-10 border-y border-line py-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="hide-scrollbar flex items-center gap-1.5 overflow-x-auto">
          <button
            type="button"
            className="chip shrink-0"
            data-active={!initialCategory}
            onClick={() => push({ category: "" })}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className="chip shrink-0"
              data-active={initialCategory === category}
              onClick={() => push({ category })}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              push({ q: query });
            }}
            className="relative flex-1 sm:flex-none"
          >
            <label htmlFor="shop-search" className="sr-only">
              Search equipment
            </label>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted" />
            <input
              id="shop-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search the rack…"
              className="field h-9 w-full rounded-full py-0 pr-3 pl-9 text-xs sm:w-56"
            />
          </form>

          <label htmlFor="shop-sort" className="sr-only">
            Sort products
          </label>
          <select
            id="shop-sort"
            value={initialSort}
            onChange={(event) => push({ sort: event.target.value })}
            className="field h-9 w-auto rounded-full py-0 pr-8 pl-3 text-[10px] uppercase"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price · low</option>
            <option value="price-desc">Price · high</option>
          </select>

          <span
            className={clsx(
              "hidden h-9 items-center rounded-full border border-line px-3 font-mono text-[9px] tracking-[0.12em] uppercase sm:inline-flex",
              total > 0 ? "text-acid" : "text-muted",
            )}
          >
            {String(total).padStart(2, "0")} items
          </span>
        </div>
      </div>
    </div>
  );
}
