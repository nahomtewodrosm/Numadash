import Link from "next/link";
import { LogoMark } from "@/components/layout/Logo";
import { ArrowUpRight, TelegramIcon } from "@/components/ui/Icons";
import { site } from "@/lib/site";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-16">
      <div className="pointer-events-none absolute inset-0 line-grid opacity-25" />
      <div className="pointer-events-none absolute -top-32 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(200,255,0,0.12),transparent_65%)]" />

      <div className="relative w-full max-w-lg">
        <div className="flex items-center justify-between">
          <LogoMark className="size-10" />
          <p className="font-mono text-[9px] tracking-[0.18em] text-muted uppercase">
            404 / off the rack
          </p>
        </div>

        <h1 className="display mt-10 text-[clamp(4.5rem,16vw,8rem)] leading-[0.7]">
          Off the
          <br />
          <span className="text-stroke">rack.</span>
        </h1>

        <p className="mt-6 max-w-sm text-sm leading-6 text-muted">
          That page does not exist — maybe it was re-racked. Head back to the
          shop floor, or ask the workshop directly on Telegram.
        </p>

        <div className="mt-8 flex flex-wrap gap-2">
          <Link href="/" className="btn-acid">
            Back to the floor
            <ArrowUpRight className="size-4" />
          </Link>
          <Link href="/shop" className="btn-ghost">
            Shop equipment
          </Link>
          <a
            href={site.telegram}
            target="_blank"
            rel="noreferrer"
            className="btn-ghost"
          >
            <TelegramIcon className="size-4" />
            Telegram
          </a>
        </div>
      </div>
    </div>
  );
}
