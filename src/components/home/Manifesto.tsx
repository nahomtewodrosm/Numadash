/* eslint-disable @next/next/no-img-element */
import { Reveal } from "@/components/home/Reveal";
import { LogoMark } from "@/components/layout/Logo";

const facts = [
  ["2019", "Workshop founded in Merkato"],
  ["1,200+", "Units delivered across Ethiopia"],
  ["14 days", "Average build time per rack"],
  ["100%", "Hand-finished and load-checked"],
];

export function Manifesto() {
  return (
    <section id="about" className="relative border-b border-line py-16 sm:py-20 lg:py-28">
      <div className="container-page grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-20">
        <Reveal>
          <div>
            <p className="micro flex items-center gap-2 text-muted">
              <span className="size-1.5 rounded-full bg-acid" />
              03 — The workshop
            </p>
            <h2 className="display mt-5 text-[clamp(3rem,7.4vw,7rem)] leading-[0.82] tracking-[-0.025em]">
              Not imports.
              <br />
              Not shortcuts.
              <br />
              <span className="text-acid">Made here.</span>
            </h2>
            <div className="mt-7 max-w-lg space-y-5">
              <p className="pt-4 text-sm leading-7 text-ink-soft">
                Habesha Iron started with one welding bay and a stubborn idea:
                Ethiopian gyms should not have to import their strength. Today we
                cut, weld and powder-coat commercial equipment in Addis — racks,
                benches, cable stations — then deliver it to studios, hotels and
                home floors across the country.
              </p>
              <p className="pt-4 text-sm leading-7 text-muted">
                No middlemen. No container waiting times. If a weld fails, you
                call the workshop that made it. That is the whole point.
              </p>
            </div>

            <div className="mt-9 grid gap-px border border-line bg-line sm:grid-cols-2">
              {facts.map(([value, label]) => (
                <div key={label} className="bg-paper p-4">
                  <p className="font-display text-2xl text-acid">{value}</p>
                  <p className="mt-1 font-mono text-[9px] leading-4 tracking-[0.1em] text-muted uppercase">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.12} y={50}>
          <div className="relative">
            <div className="absolute -inset-3 border border-acid/25" aria-hidden="true" />
            <div className="relative overflow-hidden border border-line bg-surface">
              <img
                src="/products/cable-crossover.jpg"
                alt="The Habesha Iron workshop floor"
                className="aspect-[4/5] w-full object-cover grayscale contrast-125 brightness-[0.55]"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-paper via-paper/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="micro text-acid">Merkato · Addis Ababa</p>
                    <p className="display mt-2 text-4xl sm:text-5xl">
                      Steel is
                      <br />
                      a promise.
                    </p>
                  </div>
                  <LogoMark className="size-16 shrink-0 sm:size-20" />
                </div>
              </div>
              <div className="absolute top-4 left-4 flex items-center gap-2 border border-line bg-paper/60 px-2.5 py-1 backdrop-blur-md">
                <span className="size-1.5 rounded-full bg-acid pulse-dot" />
                <span className="font-mono text-[8px] tracking-[0.14em] text-ink-soft uppercase">
                  Workshop live
                </span>
              </div>
            </div>
            <div className="absolute -right-3 -bottom-3 hidden border border-line bg-paper px-4 py-3 sm:block">
              <p className="font-mono text-[8px] tracking-[0.14em] text-muted uppercase">
                Est. 2019
              </p>
              <p className="font-display text-xl text-ink">ADDIS ABABA</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
