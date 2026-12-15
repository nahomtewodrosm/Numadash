import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/admin/AuthForms";

export const metadata: Metadata = {
  title: "Forgot password",
  robots: { index: false, follow: false },
};

interface ForgotPageProps {
  searchParams: Promise<{ identifier?: string | string[] }>;
}

export default async function ForgotPasswordPage({
  searchParams,
}: ForgotPageProps) {
  const params = await searchParams;
  const identifier = Array.isArray(params.identifier)
    ? params.identifier[0]
    : params.identifier;

  return (
    <div>
      <p className="micro flex items-center gap-2 text-acid">
        <span className="size-1.5 rounded-full bg-acid pulse-dot" />
        Account recovery
      </p>
      <h1 className="display mt-4 text-[clamp(2.8rem,7vw,4.4rem)] leading-[0.75]">
        Reset the
        <br />
        <span className="text-stroke">lock.</span>
      </h1>
      <p className="mt-4 text-sm leading-6 text-muted">
        Enter the admin email. The reset code is available in the server log
        for the administrator and expires in 15 minutes.
      </p>

      <div className="mt-8 border border-line bg-surface p-5 sm:p-6">
        <ForgotPasswordForm initialIdentifier={identifier ?? ""} />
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
