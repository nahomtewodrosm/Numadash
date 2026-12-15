import type { Metadata } from "next";
import Link from "next/link";
import { ChangePasswordForm } from "@/components/admin/AuthForms";
import { getAdminSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Change password",
  robots: { index: false, follow: false },
};

export default async function ChangePasswordPage() {
  const session = await getAdminSession();

  return (
    <div>
      <p className="micro flex items-center gap-2 text-acid">
        <span className="size-1.5 rounded-full bg-acid pulse-dot" />
        {session ? "Signed in" : "Account security"}
      </p>
      <h1 className="display mt-4 text-[clamp(2.8rem,7vw,4.4rem)] leading-[0.75]">
        Change the
        <br />
        <span className="text-stroke">password.</span>
      </h1>
      <p className="mt-4 text-sm leading-6 text-muted">
        Change the default password after the first sign-in. If you are not
        signed in, confirm the admin email along with the current password.
      </p>

      <div className="mt-8">
        <ChangePasswordForm
          email={session?.email}
          requireEmail={!session}
        />
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <Link
          href={session ? "/admin" : "/admin/login"}
          className="font-mono text-[8px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-acid"
        >
          {session ? "Back to dashboard" : "Back to sign in"}
        </Link>
        <Link
          href="/admin/forgot-password"
          className="font-mono text-[8px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-acid"
        >
          Forgot password?
        </Link>
      </div>
    </div>
  );
}
