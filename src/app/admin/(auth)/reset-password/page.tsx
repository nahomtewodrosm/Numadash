import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/admin/AuthForms";

export const metadata: Metadata = {
  title: "Set a new password",
  robots: { index: false, follow: false },
};

interface ResetPageProps {
  searchParams: Promise<{ identifier?: string | string[] }>;
}

export default async function ResetPasswordPage({ searchParams }: ResetPageProps) {
  const params = await searchParams;
  const identifier = Array.isArray(params.identifier)
    ? params.identifier[0]
    : params.identifier;

  return (
    <div>
      <p className="micro flex items-center gap-2 text-acid">
        <span className="size-1.5 rounded-full bg-acid pulse-dot" />
        Reset code
      </p>
      <h1 className="display mt-4 text-[clamp(2.8rem,7vw,4.4rem)] leading-[0.75]">
        New
        <br />
        <span className="text-acid">password.</span>
      </h1>
      <p className="mt-4 text-sm leading-6 text-muted">
        Enter the 6-digit code from Telegram and choose a new password of at
        least 8 characters.
      </p>

      <div className="mt-8 border border-line bg-surface p-5 sm:p-6">
        <ResetPasswordForm initialIdentifier={identifier ?? ""} />
      </div>

      <Link
        href="/admin/login"
        className="mt-5 inline-flex items-center gap-1.5 font-mono text-[8px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-acid"
      >
        Back to sign in
      </Link>
    </div>
  );
}
