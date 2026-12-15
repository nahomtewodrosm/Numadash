/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Reveal } from "@/components/home/Reveal";
import { ArrowUpRight } from "@/components/ui/Icons";

const categories = [
  {
    name: "Strength",
    copy: "Racks, cable stations, benches",
    image: "/products/cable-crossover.jpg",
    href: "/shop?category=Strength",
  },
  {
    name: "Free Weights",
    copy: "Dumbbells, bars, plates",
    image: "/products/dumbbells.jpg",
    href: "/shop?category=Free+Weights",
  },
  {
    name: "Cardio",
    copy: "Treadmills and conditioning",
    image: "/products/treadmill.jpg",
    href: "/shop?category=Cardio",
  },
  {
    name: "Racks",
    copy: "Storage that keeps floors clear",
    image: "/products/power-rack.jpg",
    href: "/shop?category=Storage+%26+Racks",
  },
];

export function Categories() {
  return (
    <section className="border-b border-line py-16 sm:py-20 lg:py-28">
      <div className="container-page">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="micro flex items-center gap-2 text-muted">
                <span className="size-1.5 rounded-full bg-acid" />
                05 — Choose your ground
              </p>
              <h2 className="display mt-5 text-[clamp(2.8rem,7vw,6rem)]">
                Build the floor
                <br />
                <span className="text-stroke">you train on.</span>
              </h2>
            </div>
            <Link href="/shop" className="btn-ghost mb-1">
              Browse everything
              <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, index) => (
            <Reveal key={category.name} delay={index * 0.06} y={26}>
              <Link
                href={category.href}
                className="group relative block overflow-hidden border border-line bg-surface"
              >
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover grayscale contrast-125 brightness-[0.55] transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0 group-hover:brightness-[0.78]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-paper via-paper/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <p className="font-mono text-[8px] tracking-[0.14em] text-acid uppercase">
                        0{index + 1} / Category
                      </p>
                      <h3 className="display mt-2 text-3xl leading-none">
                        {category.name}
                      </h3>
                      <p className="mt-2 text-xs text-muted">{category.copy}</p>
                    </div>
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-paper/60 text-ink-soft transition-all duration-500 group-hover:border-acid group-hover:bg-acid group-hover:text-acid-ink">
                      <ArrowUpRight className="size-4" />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
