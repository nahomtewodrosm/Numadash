import Link from "next/link";
import { ProductCard } from "@/components/shop/ProductCard";
import { Reveal } from "@/components/home/Reveal";
import { ArrowUpRight } from "@/components/ui/Icons";
import type { Product } from "@/types/catalog";

export function Collection({ products }: { products: Product[] }) {
  return (
    <section
      id="collection"
      className="border-b border-line py-16 sm:py-20 lg:py-28"
    >
      <div className="container-page">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <p className="micro flex items-center gap-2 text-muted">
                <span className="size-1.5 rounded-full bg-acid" />
                02 — The collection
              </p>
              <h2 className="display mt-5 text-[clamp(3rem,8vw,7.5rem)]">
                Iron, ready
                <br />
                <span className="text-stroke">to ship.</span>
              </h2>
            </div>
            <div className="max-w-xs pb-1">
              <p className="pt-4 text-sm leading-6 text-muted">
                Every piece is built in our Addis workshop, load-checked and
                finished by hand. Limited stock — the admin dashboard is the
                live inventory.
              </p>
              <Link href="/shop" className="btn-ghost mt-5">
                View all equipment
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>
        </Reveal>

        {products.length > 0 ? (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((product, index) => (
              <Reveal key={product.id} delay={(index % 3) * 0.06} y={28}>
                <ProductCard product={product} index={index} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-10 flex flex-col items-start gap-4 border border-dashed border-line-strong p-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="display text-3xl">The rack is empty.</p>
              <p className="mt-2 max-w-md text-sm text-muted">
                Products posted from the admin dashboard appear here instantly.
                Sign in to add the first piece of equipment.
              </p>
            </div>
            <Link href="/admin" className="btn-acid">
              Open admin
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
