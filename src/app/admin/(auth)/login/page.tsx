import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/AuthForms";
import { getAdminSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  const session = await getAdminSession();
  if (session) redirect("/admin");

  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const nextPath =
    rawNext && rawNext.startsWith("/admin") && !rawNext.startsWith("//")
      ? rawNext
      : "/admin";

  return (
    <div>
      <p className="micro flex items-center gap-2 text-acid">
        <span className="size-1.5 rounded-full bg-acid pulse-dot" />
        Admin access
      </p>
      <h1 className="display mt-4 text-[clamp(3rem,7vw,4.6rem)] leading-[0.75]">
        Sign in<span className="text-acid">.</span>
      </h1>
      <p className="mt-4 text-sm leading-6 text-muted">
        Use the workshop admin email and password. The session is protected
        with an HttpOnly JWT cookie.
      </p>

      <div className="mt-8 border border-line bg-surface p-5 sm:p-6">
        <LoginForm nextPath={nextPath} />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[8px] leading-4 tracking-[0.1em] text-muted uppercase">
          On the first run the owner account is seeded automatically.
        </p>
        <Link
          href="/admin/change-password"
          className="font-mono text-[8px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-acid"
        >
          Change password
        </Link>
      </div>
    </div>
  );
}
