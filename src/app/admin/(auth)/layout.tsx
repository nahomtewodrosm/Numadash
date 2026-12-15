import Link from "next/link";
import { LogoLockup, LogoMark } from "@/components/layout/Logo";
import { ArrowUpRight } from "@/components/ui/Icons";

export default function AdminAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-paper">
      <div className="pointer-events-none absolute inset-0 line-grid opacity-20" />
      <div className="pointer-events-none absolute -top-40 -left-32 size-[560px] rounded-full bg-[radial-gradient(circle,rgba(200,255,0,0.13),transparent_65%)]" />

      <div className="container-page relative grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        <aside className="hidden flex-col justify-between border-r border-line py-10 pr-12 lg:flex">
          <LogoLockup />

          <div>
            <p className="micro flex items-center gap-2 text-acid">
              <span className="size-1.5 rounded-full bg-acid pulse-dot" />
              Workshop control room
            </p>
            <h2 className="display mt-5 text-[clamp(4rem,8vw,7rem)] leading-[0.72]">
              LOCK
              <br />
              <span className="text-stroke">THE FLOOR.</span>
            </h2>
            <p className="mt-6 max-w-sm text-sm leading-6 text-muted">
              Products, orders, stock and customer messages — the whole
              Habesha Iron shop floor in one place.
            </p>
          </div>

          <div className="space-y-3">
            {[
              ["01", "Products", "Add equipment, prices and delivery options."],
              ["02", "Orders", "Confirm stock and update every order."],
              ["03", "Messages", "Reply to customer questions."],
            ].map(([number, label, copy]) => (
              <div
                key={number}
                className="flex items-start gap-3 border-t border-line pt-3"
              >
                <span className="font-mono text-[9px] text-acid">{number}</span>
                <div>
                  <p className="font-mono text-[9px] tracking-[0.12em] text-ink-soft uppercase">
                    {label}
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-muted">{copy}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <p className="font-mono text-[8px] tracking-[0.14em] text-muted uppercase">
              Secured · JWT session
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-mono text-[8px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-acid"
            >
              View site
              <ArrowUpRight className="size-3" />
            </Link>
          </div>
        </aside>

        <main className="flex flex-col justify-center py-12 lg:pl-12">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <LogoLockup compact />
            <Link
              href="/"
              className="font-mono text-[8px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-acid"
            >
              View site
            </Link>
          </div>

          <div className="w-full max-w-md">{children}</div>

          <div className="mt-8 flex items-center gap-2 lg:hidden">
            <LogoMark className="size-5 opacity-40" />
            <p className="font-mono text-[7px] tracking-[0.16em] text-muted uppercase">
              Built in Addis Ababa
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
