"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";
import { LogoMark } from "@/components/layout/Logo";
import {
  ArrowRight,
  ArrowUpRight,
  TelegramIcon,
} from "@/components/ui/Icons";
import { site } from "@/lib/site";

const GymScene = dynamic(
  () =>
    import("@/components/three/GymScene").then((module) => module.GymScene),
  { ssr: false, loading: () => null },
);

gsap.registerPlugin(ScrollTrigger);

const subscribeNoop = () => () => {};

function introSeenSnapshot(): boolean {
  try {
    return window.sessionStorage.getItem("hif-intro") === "seen";
  } catch {
    return false;
  }
}

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const wordmark = useRef<HTMLDivElement>(null);
  const canvasWrap = useRef<HTMLDivElement>(null);
  const loader = useRef<HTMLDivElement>(null);
  const loaderBar = useRef<HTMLSpanElement>(null);
  const loaderCount = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();
  const seenIntro = useSyncExternalStore(
    subscribeNoop,
    introSeenSnapshot,
    () => false,
  );
  const [introDone, setIntroDone] = useState(false);
  const [lowBandwidth] = useState(() => {
    if (typeof navigator === "undefined") return false;
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    return Boolean(
      connection?.saveData ||
        connection?.effectiveType === "slow-2g" ||
        connection?.effectiveType === "2g",
    );
  });
  const showLoader = !reduceMotion && !seenIntro && !introDone;

  useEffect(() => {
    if (reduceMotion || seenIntro) {
      try {
        window.sessionStorage.setItem("hif-intro", "seen");
      } catch {}
      return;
    }

    const progress = { value: 0 };
    const timeline = gsap.timeline({
      onComplete: () => {
        gsap.set(".hero-reveal, .hero-fade", {
          clearProps: "opacity,transform",
        });
        setIntroDone(true);
        try {
          window.sessionStorage.setItem("hif-intro", "seen");
        } catch {}
      },
    });

    timeline
      .to(progress, {
        value: 100,
        duration: 1.15,
        ease: "power2.inOut",
        onUpdate: () => {
          if (loaderBar.current) {
            loaderBar.current.style.width = `${progress.value}%`;
          }
          if (loaderCount.current) {
            loaderCount.current.textContent = String(
              Math.round(progress.value),
            ).padStart(2, "0");
          }
        },
      })
      .to(loader.current, {
        yPercent: -100,
        duration: 0.85,
        ease: "power4.inOut",
      })
      .from(
        ".hero-reveal",
        {
          yPercent: 115,
          opacity: 0,
          duration: 1,
          ease: "power4.out",
          stagger: 0.07,
        },
        "-=0.55",
      )
      .from(
        ".hero-fade",
        { opacity: 0, y: 18, duration: 0.7, stagger: 0.06, ease: "power2.out" },
        "-=0.55",
      );

    return () => {
      timeline.kill();
      gsap.set(".hero-reveal, .hero-fade", {
        clearProps: "opacity,transform",
      });
    };
  }, [reduceMotion, seenIntro]);

  useEffect(() => {
    if (reduceMotion) return;
    const context = gsap.context(() => {
      gsap.to(wordmark.current, {
        yPercent: -26,
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.8,
        },
      });

      gsap.to(canvasWrap.current, {
        yPercent: 8,
        scale: 1.06,
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      });
    }, section);

    return () => context.revert();
  }, [reduceMotion]);

  return (
    <section
      ref={section}
      id="top"
      className="relative isolate min-h-[100svh] overflow-hidden bg-paper"
    >
      {showLoader ? (
        <div
          ref={loader}
          className="fixed inset-0 z-[95] flex flex-col items-center justify-center gap-7 bg-paper"
          aria-hidden="true"
        >
          <LogoMark className="size-20 sm:size-24" />
          <div className="text-center">
            <p className="font-display text-2xl tracking-[0.02em] text-ink">
              HABESHA <span className="text-acid">IRON</span>
            </p>
          </div>
          <div className="w-56">
            <div className="h-px w-full overflow-hidden bg-line">
              <span
                ref={loaderBar}
                className="block h-full w-0 bg-acid transition-[width] duration-75"
              />
            </div>
            <div className="mt-3 flex items-center justify-between font-mono text-[9px] tracking-[0.18em] text-muted uppercase">
              <span>Forging the page</span>
              <span>
                <span ref={loaderCount}>00</span>%
              </span>
            </div>
          </div>
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-0 z-0 line-grid opacity-30" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[14%] z-0 select-none text-center"
      >
        <div ref={wordmark}>
          <div className="overflow-hidden">
            <p className="hero-reveal display text-[clamp(4.6rem,17.5vw,16.5rem)] leading-[0.68] text-stroke">
              HABESHA
            </p>
          </div>
          <div className="overflow-hidden">
            <p className="hero-reveal display text-[clamp(4.6rem,17.5vw,16.5rem)] leading-[0.68] text-acid">
              IRON<span className="align-top text-[0.16em] text-ink">®</span>
            </p>
          </div>
        </div>
      </div>

      <div
        ref={canvasWrap}
        className="absolute inset-0 z-10 h-full w-full"
      >
        {!lowBandwidth ? <GymScene /> : null}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-paper/25 via-transparent to-paper" />
      </div>

      <div className="pointer-events-none relative z-20 container-page flex min-h-[100svh] flex-col justify-end pt-28 pb-5">
        <div className="pointer-events-auto grid items-end gap-8 pb-8 lg:grid-cols-[1fr_auto]">
          <div className="max-w-xl">
            <p className="hero-fade mt-4 pt-4 max-w-md text-sm leading-6 text-ink-soft sm:text-[15px]">
              Commercial-grade dumbbells, racks and cable stations. Cut,
              welded and finished by hand — then shipped to your floor
              anywhere in Ethiopia.
            </p>
            <div className="hero-fade mt-6 flex flex-wrap items-center gap-3">
              <Link href="/shop" className="btn-acid">
                Shop equipment
                <ArrowUpRight className="size-4" />
              </Link>
              <a
                href={site.telegram}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost"
              >
                <TelegramIcon className="size-4" />
                Talk on Telegram
              </a>
            </div>
          </div>

          <div className="hero-fade hidden w-[260px] border border-line bg-paper/55 p-5 backdrop-blur-md lg:block">
            <p className="micro text-muted">Built for the long haul</p>
            <dl className="mt-4 space-y-3">
              {[
                ["Load tested", "500 KG"],
                ["Frame warranty", "5 YEARS"],
                ["Finish", "POWDER COAT"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-4 border-b border-line/70 pb-3 last:border-0 last:pb-0"
                >
                  <dt className="font-mono text-[9px] tracking-[0.12em] text-muted uppercase">
                    {label}
                  </dt>
                  <dd className="font-mono text-[10px] tracking-[0.08em] text-acid">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="hero-fade flex items-center justify-end gap-4 border-t border-line/70 pt-4">
          <a
            href="#collection"
            className="pointer-events-auto inline-flex items-center gap-2 font-mono text-[9px] tracking-[0.16em] text-muted uppercase transition-colors hover:text-acid"
          >
            Scroll · Next
            <ArrowRight className="size-3.5 rotate-90" />
          </a>
          <div className="hidden items-center gap-1.5 sm:flex">
            <span className="h-px w-8 bg-acid" />
            <span className="h-px w-8 bg-line-strong" />
            <span className="h-px w-8 bg-line-strong" />
            <span className="h-px w-8 bg-line-strong" />
          </div>
        </div>
      </div>
    </section>
  );
}
