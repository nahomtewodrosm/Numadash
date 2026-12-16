import type { Metadata } from "next";
import Link from "next/link";
import { ShopControls } from "@/components/shop/ShopControls";
import { ProductCard } from "@/components/shop/ProductCard";
import { Reveal } from "@/components/home/Reveal";
import { ArrowUpRight, TelegramIcon } from "@/components/ui/Icons";
import {
  getProductCategories,
  getPublicProducts,
} from "@/lib/products";
import { categories as baseCategories } from "@/lib/site";
import { site } from "@/lib/site";
import type { Product } from "@/types/catalog";

export const metadata: Metadata = {
  title: "Shop gym equipment",
  description:
    "Shop commercial-grade gym equipment manufactured in Addis Ababa — dumbbells, racks, cable stations, benches and cardio.",
  alternates: { canonical: "/shop" },
};

export const dynamic = "force-dynamic";

interface ShopPageProps {
  searchParams: Promise<{
    category?: string | string[];
    sort?: string | string[];
    q?: string | string[];
  }>;
}

function firstValue(value: string | string[] | undefined): string {
  return typeof value === "string" ? value : "";
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const category = firstValue(params.category);
  const sortParam = firstValue(params.sort);
  const sort =
    sortParam === "price-asc" || sortParam === "price-desc"
      ? sortParam
      : "newest";
  const query = firstValue(params.q).trim().toLowerCase();

  let products: Product[] = [];
  let productCategories: string[] = [...baseCategories];

  try {
    products = await getPublicProducts({
      category: category || undefined,
      sort,
      limit: 200,
    });
    const storedCategories = await getProductCategories();
    productCategories = Array.from(
      new Set([...storedCategories, ...baseCategories]),
    );
  } catch (error) {
    console.error("Could not load the shop", error);
  }

  if (query) {
    products = products.filter((product) =>
      `${product.name} ${product.category} ${product.description}`
        .toLowerCase()
        .includes(query),
    );
  }

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="pointer-events-none absolute inset-0 line-grid opacity-25" />
        <div className="container-page relative py-14 sm:py-16 lg:py-20">
          <p className="micro flex items-center gap-2 text-muted">
            <Link href="/" className="transition-colors hover:text-acid">
              Home
            </Link>
            <span className="text-line-strong">/</span>
            Shop
          </p>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-8">
            <div>
              <h1 className="display text-[clamp(4.5rem,15vw,12rem)] leading-[0.7]">
                The rack<span className="text-acid">.</span>
              </h1>
              <p className="mt-5 max-w-lg text-sm leading-6 text-muted">
                Commercial-grade equipment, built in Addis Ababa. Prices,
                stock and delivery options are posted live by the workshop
                admin.
              </p>
            </div>
            <div className="grid w-full max-w-sm grid-cols-3 gap-px border border-line bg-line sm:w-auto">
              {[
                ["01", "Made", "In Addis"],
                ["02", "Ship", "Nationwide"],
                ["03", "Confirm", "On Telegram"],
              ].map(([number, label, value]) => (
                <div key={label} className="bg-paper p-3">
                  <p className="font-mono text-[8px] text-acid">{number}</p>
                  <p className="mt-2 font-mono text-[8px] tracking-[0.12em] text-muted uppercase">
                    {label}
                  </p>
                  <p className="mt-1 text-[11px] text-ink-soft">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-10 sm:py-12">
        <ShopControls
          categories={productCategories}
          initialCategory={category}
          initialSort={sort}
          initialQuery={firstValue(params.q)}
          total={products.length}
        />

        {products.length > 0 ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product, index) => (
              <Reveal key={product.id} delay={(index % 4) * 0.05} y={24}>
                <ProductCard product={product} index={index} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-10 flex flex-col items-start gap-6 border border-dashed border-line-strong p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div>
              <p className="display text-4xl">Nothing on this shelf.</p>
              <p className="mt-3 max-w-md text-sm leading-6 text-muted">
                No equipment matches that filter yet. Try another category or
                ask the workshop to build it — custom pieces are our default.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/shop" className="btn-ghost">
                Reset filters
              </Link>
              <a
                href={site.telegram}
                target="_blank"
                rel="noreferrer"
                className="btn-acid"
              >
                <TelegramIcon className="size-4" />
                Request a build
              </a>
            </div>
          </div>
        )}

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-line pt-6 sm:flex-row sm:items-center">
          <p className="font-mono text-[9px] tracking-[0.12em] text-muted uppercase">
            All prices in Ethiopian Birr · Delivery confirmed by the admin
          </p>
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-ink-soft uppercase transition-colors hover:text-acid"
          >
            Review your cart
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </section>
    </>
  );
}
