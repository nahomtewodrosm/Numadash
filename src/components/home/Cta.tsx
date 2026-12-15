import Link from "next/link";
import { Reveal } from "@/components/home/Reveal";
import { ArrowUpRight, TelegramIcon } from "@/components/ui/Icons";
import { site } from "@/lib/site";

export function Cta() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-24 lg:py-32">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-1/2 left-1/2 size-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(200,255,0,0.09),transparent_60%)]" />
        <div className="absolute inset-0 line-grid opacity-20" />
      </div>

      <div className="container-page">
        <Reveal>
          <div className="text-center">
            <p className="micro inline-flex items-center gap-2 text-muted">
              <span className="size-1.5 rounded-full bg-acid pulse-dot" />
              06 — Ready when you are
            </p>
            <h2 className="display mt-6 text-[clamp(4rem,14vw,13rem)] leading-[0.72]">
              Ready
              <br />
              <span className="text-stroke-acid">to lift?</span>
            </h2>
            <p className="mx-auto mt-7 max-w-md pt-4 text-sm leading-6 text-muted">
              Pick it from the shop, send your details, and the admin will
              confirm stock and delivery with you on Telegram. No checkout maze.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/shop" className="btn-acid">
                Enter the shop
                <ArrowUpRight className="size-4" />
              </Link>
              <a
                href={site.telegram}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost"
              >
                <TelegramIcon className="size-4" />
                Custom build on Telegram
              </a>
            </div>
            <p className="mt-6 font-mono text-[9px] tracking-[0.14em] text-muted uppercase">
              {site.location} · Confirmed personally by the workshop
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
