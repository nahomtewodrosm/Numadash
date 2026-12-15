"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";

gsap.registerPlugin(ScrollTrigger);

const stats = [
  { value: 500, suffix: "kg", label: "Load tested", detail: "Every rack and bench" },
  { value: 1200, suffix: "+", label: "Units delivered", detail: "Across Ethiopia" },
  { value: 5, suffix: "yrs", label: "Frame warranty", detail: "Welds and structure" },
  { value: 14, suffix: "days", label: "Build time", detail: "Average per custom rack" },
];

export function QuickFacts() {
  const section = useRef<HTMLElement>(null);
  const values = useRef<Array<HTMLSpanElement | null>>([]);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;

    const context = gsap.context(() => {
      stats.forEach((stat, index) => {
        const element = values.current[index];
        if (!element) return;
        const counter = { value: 0 };

        gsap.to(counter, {
          value: stat.value,
          duration: 1.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section.current,
            start: "top 78%",
            once: true,
          },
          onUpdate: () => {
            element.textContent = new Intl.NumberFormat("en-US", {
              maximumFractionDigits: 0,
            }).format(Math.round(counter.value));
          },
        });
      });
    }, section);

    return () => context.revert();
  }, [reduceMotion]);

  return (
    <section
      ref={section}
      className="relative overflow-hidden border-b border-line py-16 sm:py-20 lg:py-28"
    >
      <div className="pointer-events-none absolute top-1/2 left-1/2 -z-10 size-[760px] -translate-x-1/2 -translate-y-1/2">
        <div className="ring-spin absolute inset-0 rounded-full border border-acid/15" />
        <div className="absolute inset-16 rounded-full border border-line" />
        <div className="absolute inset-32 rounded-full border border-acid/10" />
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(200,255,0,0.055),transparent_62%)]" />
      </div>

      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="micro flex items-center gap-2 text-muted">
              <span className="size-1.5 rounded-full bg-acid" />
              04 — Quick facts
            </p>
            <h2 className="display mt-5 text-[clamp(2.8rem,7vw,6rem)]">
              The numbers
              <br />
              <span className="text-stroke">that matter.</span>
            </h2>
          </div>
          <p className="max-w-xs pt-4 pb-2 text-sm leading-6 text-muted">
            Not marketing math. These are the checks we run before anything
            leaves the workshop.
          </p>
        </div>

        <div className="mt-10 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className="group relative bg-paper p-6 transition-colors hover:bg-surface sm:p-8"
            >
              <span className="absolute top-4 right-4 font-mono text-[9px] text-muted">
                0{index + 1}
              </span>
              <p className="font-display text-[clamp(3rem,6vw,5rem)] leading-none text-ink">
                <span
                  ref={(element) => {
                    values.current[index] = element;
                  }}
                >
                  {stat.value}
                </span>
                <span className="ml-1 text-acid">{stat.suffix}</span>
              </p>
              <p className="mt-5 font-mono text-[9px] tracking-[0.14em] text-ink-soft uppercase">
                {stat.label}
              </p>
              <p className="mt-1 text-xs text-muted">{stat.detail}</p>
              <span className="mt-6 block h-px w-8 bg-acid transition-all duration-500 group-hover:w-16" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
