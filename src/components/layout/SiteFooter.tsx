import Link from "next/link";
import { ContactForm } from "@/components/site/ContactForm";
import { LogoMark } from "@/components/layout/Logo";
import {
  ArrowUpRight,
  TelegramIcon,
  TikTokIcon,
} from "@/components/ui/Icons";
import { site } from "@/lib/site";
import { MerkatoMap } from "@/components/layout/MerkatoMap";

const footerNav = [
  { href: "/shop", label: "Shop all" },
  { href: "/#collection", label: "New arrivals" },
  { href: "/#about", label: "The workshop" },
  { href: "/cart", label: "Your cart" },
  { href: "/admin", label: "Admin" },
];

export function SiteFooter() {
  return (
    <footer id="contact" className="border-t border-line bg-paper-deep">
      <div className="relative isolate min-h-[360px] overflow-hidden border-b border-line sm:min-h-[440px]">
        <MerkatoMap />
        <div className="pointer-events-none absolute inset-0 z-[400] bg-[linear-gradient(180deg,rgba(5,5,5,0.28),rgba(5,5,5,0.82)_82%)]" />
        <div className="pointer-events-none absolute inset-0 z-[401] bg-[radial-gradient(circle_at_50%_42%,transparent_0%,rgba(5,5,5,0.12)_35%,rgba(5,5,5,0.82)_100%)]" />
        <div className="container-page relative z-[402] flex min-h-[360px] items-end pb-10 sm:min-h-[440px] sm:pb-14">
          <div className="map-title-reveal">
            <p className="micro flex items-center gap-2 text-acid">
              <span className="size-1.5 rounded-full bg-acid" />
              Made in Merkato / Addis Ababa
            </p>
            <p className="display mt-4 text-[clamp(3.2rem,11vw,10rem)] leading-[0.72] text-ink">
              HABESHA
              <br />
              <span className="text-stroke">IRON.</span>
            </p>
          </div>
          <span className="absolute right-5 bottom-8 font-mono text-[8px] tracking-[0.14em] text-ink-soft/70 uppercase sm:right-8 sm:bottom-12 lg:right-12">
            9.0300° N / 38.7400° E
          </span>
        </div>
      </div>

      <div className="container-page relative z-10 grid gap-12 py-16 lg:grid-cols-[1fr_1.02fr] lg:gap-20 lg:py-24">
        <div className="flex flex-col justify-between gap-10">
          <div>
            <p className="micro flex items-center gap-2 text-muted">
              <span className="size-1.5 rounded-full bg-acid" />
              04 — Contact / custom builds
            </p>
            <h2 className="display mt-5 text-[clamp(2.8rem,7vw,6rem)]">
              Let&apos;s build
              <br />
              your <span className="text-acid">floor.</span>
            </h2>
            <p className="mt-5 max-w-md text-sm leading-6 text-muted">
              One rack or a full commercial fit-out — tell us the space, the
              numbers and the deadline. We manufacture in Addis, deliver across
              Ethiopia and confirm every order personally on Telegram.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="border-t border-line pt-3">
                <p className="micro text-muted">Workshop</p>
                <p className="mt-2 text-sm text-ink-soft">{site.address}</p>
                <p className="mt-1 text-xs text-muted">{site.hours}</p>
              </div>
              <div className="border-t border-line pt-3">
                <p className="micro text-muted">Direct line</p>
                <a
                  href={`tel:${site.phone.replace(/\s/g, "")}`}
                  className="mt-2 block text-sm text-ink-soft transition-colors hover:text-acid"
                >
                  {site.phone}
                </a>
                <a
                  href={site.telegram}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block text-xs text-muted transition-colors hover:text-acid"
                >
                  {site.telegramHandle}
                </a>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-2">
              <a
                href={site.telegram}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost h-11"
              >
                <TelegramIcon className="size-4" />
                Telegram
                <ArrowUpRight className="size-3.5" />
              </a>
              <a
                href={site.tiktok}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost h-11"
              >
                <TikTokIcon className="size-4" />
                TikTok
                <ArrowUpRight className="size-3.5" />
              </a>
            </div>
          </div>

          <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Footer">
            {footerNav.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="font-mono text-[10px] tracking-[0.14em] text-muted uppercase transition-colors hover:text-acid"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <ContactForm />
      </div>

      <div className="overflow-hidden border-y border-line">
        <div className="flex items-center justify-between gap-6 px-5 py-7 sm:px-8 lg:px-12">
          <LogoMark className="size-12 shrink-0 opacity-80 sm:size-16" />
          <p className="display whitespace-nowrap text-[clamp(2.6rem,11vw,10rem)] leading-[0.72] text-stroke">
            HABESHA IRON
          </p>
          <span className="hidden shrink-0 font-mono text-[9px] tracking-[0.16em] text-muted sm:block">
            EST. ADDIS
            <br />
            2026
          </span>
        </div>
      </div>

      <div className="container-page flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-[9px] tracking-[0.12em] text-muted uppercase">
          © {new Date().getFullYear()} Habesha Iron Fitness Manufacture · Addis
          Ababa
        </p>
        <p className="font-mono text-[9px] tracking-[0.12em] text-muted uppercase">
          {site.coordinates} · Built with steel & code
        </p>
      </div>
    </footer>
  );
}
