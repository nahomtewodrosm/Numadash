import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChangePasswordForm } from "@/components/admin/AuthForms";
import { ArrowUpRight, CheckIcon, TelegramIcon, TikTokIcon } from "@/components/ui/Icons";
import { getAdminSession } from "@/lib/auth";
import { isMongoConfigured } from "@/lib/mongodb";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Settings",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const checks = [
    {
      key: "MONGODB_URI",
      label: "MongoDB connection",
      ok: isMongoConfigured(),
      note: isMongoConfigured()
        ? "Products, orders, messages and the admin account are stored in MongoDB."
        : "Add MONGODB_URI to .env and restart the server.",
    },
    {
      key: "JWT_SECRET",
      label: "Session secret",
      ok: Boolean(process.env.JWT_SECRET),
      note: process.env.JWT_SECRET
        ? "Admin sessions are signed with your own secret."
        : "Using the development fallback. Set JWT_SECRET before deploying.",
    },
    {
      key: "NEXT_PUBLIC_SITE_URL",
      label: "Public site URL",
      ok: Boolean(process.env.NEXT_PUBLIC_SITE_URL),
      note: process.env.NEXT_PUBLIC_SITE_URL ?? "Falls back to localhost.",
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="micro flex items-center gap-2 text-acid">
            <span className="size-1.5 rounded-full bg-acid pulse-dot" />
            Settings / secure
          </p>
          <h1 className="display mt-4 text-[clamp(2.9rem,6.5vw,5.2rem)] leading-[0.75]">
            Control
            <br />
            <span className="text-stroke">room.</span>
          </h1>
        </div>
        <Link href="/admin" className="btn-ghost h-10">
          Back to overview
        </Link>
      </div>

      <div className="mt-8 grid gap-4 xl:grid-cols-[1.05fr_0.95fr] xl:items-start">
        <div className="space-y-4">
          <section className="border border-line bg-surface p-5 sm:p-6">
            <p className="micro text-muted">Account</p>
            <h2 className="display mt-1 text-2xl">Administrator</h2>
            <dl className="mt-4 space-y-3">
              {[
                ["Email", session.email],
                ["Role", "Owner / admin"],
                ["Session", "HttpOnly JWT · 7 days"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-start justify-between gap-4 border-b border-line/70 pb-3 last:border-0 last:pb-0"
                >
                  <dt className="font-mono text-[9px] tracking-[0.1em] text-muted uppercase">
                    {label}
                  </dt>
                  <dd className="break-all text-right text-xs text-ink-soft">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-4 border border-acid/30 bg-acid-soft p-3.5">
              <p className="flex items-start gap-2 text-[11px] leading-5 text-ink-soft">
                <CheckIcon className="mt-0.5 size-3.5 shrink-0 text-acid" />
                The owner account was seeded with the password from{" "}
                <code className="text-acid">ADMIN_PASSWORD</code> on the first
                login. Change it below if you are still using the default{" "}
                <code className="text-acid">12345678</code>.
              </p>
            </div>
          </section>

          <ChangePasswordForm email={session.email} />

          <section className="border border-line bg-surface p-5 sm:p-6">
            <p className="micro text-muted">Public channels</p>
            <div className="mt-3 space-y-2">
              <a
                href={site.telegram}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 border border-line px-3 py-2.5 transition-colors hover:border-acid/40"
              >
                <span className="inline-flex items-center gap-2.5 text-xs text-ink-soft">
                  <TelegramIcon className="size-4 text-acid" />
                  {site.telegramHandle}
                </span>
                <ArrowUpRight className="size-3.5 text-muted" />
              </a>
              <a
                href={site.tiktok}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 border border-line px-3 py-2.5 transition-colors hover:border-acid/40"
              >
                <span className="inline-flex items-center gap-2.5 text-xs text-ink-soft">
                  <TikTokIcon className="size-4 text-acid" />
                  {site.tiktokHandle}
                </span>
                <ArrowUpRight className="size-3.5 text-muted" />
              </a>
            </div>
            <p className="mt-3 font-mono text-[8px] leading-4 tracking-[0.08em] text-muted uppercase">
              Social URLs come from NEXT_PUBLIC_TELEGRAM_URL and
              NEXT_PUBLIC_TIKTOK_URL in .env.
            </p>
          </section>
        </div>

        <div className="space-y-4">
          <section className="border border-line bg-surface">
            <div className="border-b border-line px-5 py-4">
              <p className="micro text-muted">Environment</p>
              <h2 className="display mt-1 text-2xl">Configuration</h2>
            </div>
            <ul>
              {checks.map((check) => (
                <li
                  key={check.key}
                  className="border-b border-line px-5 py-4 last:border-0"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-mono text-[9px] tracking-[0.1em] text-ink-soft uppercase">
                      {check.label}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[7px] tracking-[0.1em] uppercase ${
                        check.ok
                          ? "border-success/40 bg-success/10 text-success"
                          : "border-[#ffd352]/40 bg-[#ffd352]/10 text-[#ffd352]"
                      }`}
                    >
                      <span className="size-1 rounded-full bg-current" />
                      {check.ok ? "Set" : "Missing"}
                    </span>
                  </div>
                  <p className="mt-1.5 font-mono text-[8px] tracking-[0.06em] text-muted uppercase">
                    {check.key}
                  </p>
                  <p className="mt-1.5 text-[11px] leading-5 text-muted">
                    {check.note}
                  </p>
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-5 py-4">
              <p className="font-mono text-[8px] leading-4 tracking-[0.08em] text-muted uppercase">
                All keys live in .env. Copy .env.example to start fresh.
              </p>
            </div>
          </section>

          <section className="border border-line bg-surface p-5 sm:p-6">
            <p className="micro text-muted">Before you publish</p>
            <ol className="mt-3 space-y-2.5">
              {[
                "Set a strong JWT_SECRET.",
                "Change the admin password from the default.",
                "Confirm the public Telegram channel and social URLs.",
                "Point NEXT_PUBLIC_SITE_URL at the live domain.",
                "Run npm run seed to load the starter catalogue if needed.",
              ].map((item, index) => (
                <li key={item} className="flex gap-2.5 text-[11px] leading-5 text-muted">
                  <span className="font-mono text-[8px] text-acid">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {item}
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
