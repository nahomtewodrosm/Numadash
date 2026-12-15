import type { Metadata } from "next";
import Link from "next/link";
import { StatsOverview } from "@/components/admin/StatsOverview";
import { getAdminStats } from "@/lib/stats";
import type { AdminStats } from "@/types/catalog";

export const metadata: Metadata = {
  title: "Admin overview",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  let stats: AdminStats | null = null;
  let error = "";

  try {
    stats = await getAdminStats();
  } catch (cause) {
    console.error("Could not load admin stats", cause);
    error =
      "The dashboard could not reach MongoDB. Check MONGODB_URI in .env and restart the server.";
  }

  if (!stats) {
    return (
      <div>
        <p className="micro text-danger">Overview / offline</p>
        <h1 className="display mt-4 text-5xl leading-[0.75]">
          No connection
          <br />
          <span className="text-stroke">to the floor.</span>
        </h1>
        <div className="mt-8 max-w-xl border border-danger/30 bg-danger/5 p-5">
          <p className="text-sm leading-6 text-ink-soft">{error}</p>
          <p className="mt-3 text-xs leading-5 text-muted">
            The MongoDB URI is read from <code className="text-acid">.env</code>.
            After updating it, restart <code className="text-acid">npm run dev</code>.
          </p>
          <Link href="/admin" className="btn-ghost mt-5">
            Try again
          </Link>
        </div>
      </div>
    );
  }

  return <StatsOverview stats={stats} />;
}
