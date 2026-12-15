import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/shop/AddToCart";
import { ProductGallery } from "@/components/shop/ProductGallery";
import { ProductCard } from "@/components/shop/ProductCard";
import { Reveal } from "@/components/home/Reveal";
import {
  ArrowUpRight,
  CheckIcon,
  TelegramIcon,
} from "@/components/ui/Icons";
import { getProductBySlug, getPublicProducts } from "@/lib/products";
import { formatETB } from "@/lib/format";
import { site } from "@/lib/site";
import type { Product } from "@/types/catalog";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

async function loadProduct(slug: string): Promise<Product | null> {
  try {
    const product = await getProductBySlug(slug);
    if (!product || !product.active) return null;
    return product;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await loadProduct(slug);
  if (!product) return { title: "Equipment not found" };

  return {
    title: product.name,
    description: product.description.slice(0, 160),
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: {
      title: `${product.name} — Habesha Iron Fitness`,
      description: product.description.slice(0, 160),
      images: product.images[0] ? [{ url: product.images[0] }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await loadProduct(slug);
  if (!product) notFound();

  let related: Product[] = [];
  try {
    const products = await getPublicProducts({
      category: product.category,
      limit: 5,
    });
    related = products
      .filter((item) => item.id !== product.id)
      .slice(0, 4);
  } catch {
    related = [];
  }

  const save =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? product.compareAtPrice - product.price
      : 0;

  return (
    <>
      <section className="border-b border-line">
        <div className="container-page py-7">
          <p className="micro flex flex-wrap items-center gap-2 text-muted">
            <Link href="/" className="transition-colors hover:text-acid">
              Home
            </Link>
            <span className="text-line-strong">/</span>
            <Link href="/shop" className="transition-colors hover:text-acid">
              Shop
            </Link>
            <span className="text-line-strong">/</span>
            <span className="text-ink-soft">{product.category}</span>
          </p>
        </div>
      </section>

      <section className="container-page py-8 sm:py-12">
        <div className="grid gap-10 lg:grid-cols-[1.06fr_0.94fr] lg:gap-14">
          <ProductGallery images={product.images} name={product.name} />

          <div className="self-start lg:sticky lg:top-24">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip border-acid/35 bg-acid-soft text-acid">
                {product.category}
              </span>
              {product.featured ? (
                <span className="chip">Workshop pick</span>
              ) : null}
            </div>

            <h1 className="display mt-5 text-[clamp(2.7rem,5vw,4.8rem)] leading-[0.88]">
              {product.name}
            </h1>

            <div className="mt-5 flex flex-wrap items-end gap-3 border-b border-line pb-5">
              <p className="font-mono text-2xl tracking-[0.01em] text-acid">
                {formatETB(product.price)}
              </p>
              {product.compareAtPrice ? (
                <p className="font-mono text-sm text-muted line-through">
                  {formatETB(product.compareAtPrice)}
                </p>
              ) : null}
              {save > 0 ? (
                <span className="mb-0.5 bg-acid px-2 py-1 font-mono text-[8px] font-semibold tracking-[0.1em] text-acid-ink uppercase">
                  Save {formatETB(save)}
                </span>
              ) : null}
            </div>

            <p className="mt-5 text-sm leading-7 text-ink-soft">
              {product.description || "Built in our Addis workshop."}
            </p>

            <AddToCart product={product} />
          </div>
        </div>

        <div className="mt-16 grid gap-10 border-t border-line pt-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          <div>
            <p className="micro flex items-center gap-2 text-muted">
              <span className="size-1.5 rounded-full bg-acid" />
              The build
            </p>
            <h2 className="display mt-4 text-4xl sm:text-5xl">
              Made to be <span className="text-stroke">loaded.</span>
            </h2>
            <p className="mt-5 max-w-xl whitespace-pre-line text-sm leading-7 text-muted">
              {product.description ||
                "Every piece is cut, welded and finished in our Merkato workshop. Ask us for custom dimensions, colours or branding."}
            </p>

            {product.specs.length ? (
              <dl className="mt-8 border-t border-line">
                {product.specs.map((spec) => (
                  <div
                    key={`${spec.label}-${spec.value}`}
                    className="flex items-start justify-between gap-6 border-b border-line py-3.5"
                  >
                    <dt className="font-mono text-[9px] tracking-[0.12em] text-muted uppercase">
                      {spec.label}
                    </dt>
                    <dd className="text-right text-sm text-ink-soft">
                      {spec.value}
                    </dd>
                  </div>
                ))}
                <div className="flex items-start justify-between gap-6 border-b border-line py-3.5">
                  <dt className="font-mono text-[9px] tracking-[0.12em] text-muted uppercase">
                    Origin
                  </dt>
                  <dd className="text-right text-sm text-ink-soft">
                    {site.address}
                  </dd>
                </div>
              </dl>
            ) : null}
          </div>

          <aside className="space-y-4">
            <div className="panel p-5">
              <p className="micro text-acid">Assurance</p>
              <ul className="mt-4 space-y-3">
                {[
                  "Load-checked before dispatch",
                  "5-year frame warranty",
                  "Workshop support in Addis",
                  "Nationwide delivery available",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-ink-soft">
                    <CheckIcon className="mt-0.5 size-4 shrink-0 text-acid" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="panel p-5">
              <p className="micro text-muted">Need a custom size?</p>
              <p className="mt-2 text-sm leading-6 text-muted">
                We build to your floor plan. Send the dimensions and we will
                quote you on Telegram.
              </p>
              <a
                href={site.telegram}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost mt-4 w-full"
              >
                <TelegramIcon className="size-4" />
                Message the workshop
              </a>
            </div>

            <Link
              href="/shop"
              className="inline-flex items-center gap-2 font-mono text-[9px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-acid"
            >
              Back to the rack
              <ArrowUpRight className="size-3.5" />
            </Link>
          </aside>
        </div>

        {related.length > 0 ? (
          <div className="mt-16 border-t border-line pt-10">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="micro text-muted">Same floor</p>
                <h2 className="display mt-3 text-4xl sm:text-5xl">
                  Pairs well with
                </h2>
              </div>
              <Link href="/shop" className="btn-ghost mb-1 hidden sm:inline-flex">
                View all
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item, index) => (
                <Reveal key={item.id} delay={index * 0.05} y={22}>
                  <ProductCard product={item} index={index} />
                </Reveal>
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </>
  );
}
