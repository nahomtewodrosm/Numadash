"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { ArrowRight, ArrowUpRight, CheckIcon } from "@/components/ui/Icons";

const labelClass = "label";
const fieldClass = "field";

type FieldErrors = Record<string, string>;

async function postJson<T>(
  url: string,
  body: unknown,
): Promise<{ ok: boolean; data: T & { error?: string; fieldErrors?: FieldErrors } }> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as T & {
    error?: string;
    fieldErrors?: FieldErrors;
  };
  return { ok: response.ok, data };
}

function ErrorNote({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="mt-4 border border-danger/40 bg-danger/5 p-3 text-xs leading-5 text-danger"
    >
      {message}
    </p>
  );
}

function SubmitButton({
  pending,
  label,
  pendingLabel,
}: {
  pending: boolean;
  label: string;
  pendingLabel: string;
}) {
  return (
    <button type="submit" className="btn-acid mt-5 w-full" disabled={pending}>
      {pending ? pendingLabel : label}
      <ArrowRight className="size-4" />
    </button>
  );
}

export function LoginForm({ nextPath = "/admin" }: { nextPath?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [identifier, setIdentifier] = useState("admin@habeshairon.com");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const { ok, data } = await postJson<{ admin?: { email: string } }>(
        "/api/auth/login",
        { identifier, password },
      );
      if (!ok) {
        setError(data.error ?? "Could not sign in.");
        return;
      }
      toast("Welcome back to the workshop.", "success");
      router.replace(nextPath);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <div>
        <label htmlFor="login-email" className={labelClass}>
          Admin email
        </label>
        <input
          id="login-email"
          className={fieldClass}
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          type="email"
          autoComplete="username"
          required
          maxLength={160}
          placeholder="admin@habeshairon.com"
        />
      </div>
      <div className="mt-4">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="login-password" className={labelClass}>
            Password
          </label>
          <Link
            href="/admin/forgot-password"
            className="mb-1.5 font-mono text-[8px] tracking-[0.12em] text-acid/80 uppercase transition-colors hover:text-acid"
          >
            Forgot?
          </Link>
        </div>
        <input
          id="login-password"
          className={fieldClass}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          type="password"
          autoComplete="current-password"
          required
          maxLength={200}
          placeholder="••••••••"
        />
      </div>

      <ErrorNote message={error} />
      <SubmitButton
        pending={pending}
        label="Enter dashboard"
        pendingLabel="Opening…"
      />

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
        <Link
          href="/admin/reset-password"
          className="font-mono text-[8px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-acid"
        >
          Use a reset code
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1 font-mono text-[8px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-acid"
        >
          Back to site
          <ArrowUpRight className="size-3" />
        </Link>
      </div>
    </form>
  );
}

export function ForgotPasswordForm({ initialIdentifier = "" }: { initialIdentifier?: string }) {
  const toast = useToast();
  const [identifier, setIdentifier] = useState(
    initialIdentifier || "admin@habeshairon.com",
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [devCode, setDevCode] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const { ok, data } = await postJson<{ message?: string; devCode?: string }>(
        "/api/auth/forgot-password",
        { identifier },
      );
      if (!ok) {
        setError(data.error ?? "Could not request a reset code.");
        return;
      }
      setSent(true);
      setDevCode(data.devCode ?? "");
      toast("Reset code requested.", "success");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (sent) {
    return (
      <div>
        <div className="flex items-start gap-3 border border-acid/30 bg-acid-soft p-4">
          <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-acid text-acid-ink">
            <CheckIcon className="size-3" />
          </span>
          <div>
            <p className="font-mono text-[9px] tracking-[0.12em] text-acid uppercase">
              Code requested
            </p>
            <p className="mt-1.5 text-xs leading-5 text-ink-soft">
              If that admin email exists, a 6-digit code was generated. It
              expires in 15 minutes.
            </p>
          </div>
        </div>

        {devCode ? (
          <div className="mt-4 border border-line bg-paper-deep p-4">
            <p className="micro text-muted">Development code</p>
            <p className="mt-1 font-mono text-2xl tracking-[0.18em] text-acid">
              {devCode}
            </p>
            <p className="mt-1 text-[11px] leading-5 text-muted">
              In development, the code is shown here for local testing.
            </p>
          </div>
        ) : null}

        <Link
          href={`/admin/reset-password?identifier=${encodeURIComponent(identifier)}`}
          className="btn-acid mt-5 w-full"
        >
          Enter the reset code
          <ArrowRight className="size-4" />
        </Link>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-3 w-full text-center font-mono text-[8px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-acid"
        >
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit}>
      <div>
        <label htmlFor="forgot-email" className={labelClass}>
          Admin email
        </label>
        <input
          id="forgot-email"
          className={fieldClass}
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          type="email"
          autoComplete="username"
          required
          maxLength={160}
        />
      </div>

      <ErrorNote message={error} />
      <SubmitButton
        pending={pending}
        label="Send reset code"
        pendingLabel="Sending…"
      />

      <div className="mt-5 border-t border-line pt-4">
        <p className="text-[11px] leading-5 text-muted">
          The code is printed in the server log for the administrator.
        </p>
        <Link
          href="/admin/login"
          className="mt-3 inline-flex items-center gap-1.5 font-mono text-[8px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-acid"
        >
          Back to sign in
        </Link>
      </div>
    </form>
  );
}

export function ResetPasswordForm({ initialIdentifier = "" }: { initialIdentifier?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [identifier, setIdentifier] = useState(
    initialIdentifier || "admin@habeshairon.com",
  );
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (newPassword !== confirm) {
      setError("The two new passwords do not match.");
      return;
    }
    setPending(true);
    try {
      const { ok, data } = await postJson<Record<string, never>>(
        "/api/auth/reset-password",
        { identifier, code: code.trim(), newPassword },
      );
      if (!ok) {
        setError(data.error ?? "Could not reset the password.");
        return;
      }
      setDone(true);
      toast("Password updated. Sign in with the new password.", "success");
      window.setTimeout(() => router.push("/admin/login"), 1600);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-acid text-acid-ink">
          <CheckIcon className="size-6" />
        </span>
        <p className="display mt-5 text-3xl">Password reset.</p>
        <p className="mt-2 text-xs leading-5 text-muted">
          Taking you to the sign-in screen…
        </p>
        <Link href="/admin/login" className="btn-acid mt-5 w-full">
          Sign in now
          <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit}>
      <div>
        <label htmlFor="reset-email" className={labelClass}>
          Admin email
        </label>
        <input
          id="reset-email"
          className={fieldClass}
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          type="email"
          autoComplete="username"
          required
          maxLength={160}
        />
      </div>
      <div className="mt-4">
        <label htmlFor="reset-code" className={labelClass}>
          6-digit code
        </label>
        <input
          id="reset-code"
          className={`${fieldClass} font-mono tracking-[0.3em]`}
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          placeholder="000000"
        />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="reset-password" className={labelClass}>
            New password
          </label>
          <input
            id="reset-password"
            className={fieldClass}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={200}
            placeholder="At least 8 characters"
          />
        </div>
        <div>
          <label htmlFor="reset-confirm" className={labelClass}>
            Confirm password
          </label>
          <input
            id="reset-confirm"
            className={fieldClass}
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={200}
          />
        </div>
      </div>

      <ErrorNote message={error} />
      <SubmitButton
        pending={pending}
        label="Set new password"
        pendingLabel="Saving…"
      />

      <Link
        href="/admin/forgot-password"
        className="mt-5 block text-center font-mono text-[8px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-acid"
      >
        Request a new code
      </Link>
    </form>
  );
}

export function ChangePasswordForm({
  email,
  requireEmail = false,
}: {
  email?: string;
  requireEmail?: boolean;
}) {
  const toast = useToast();
  const [identifier, setIdentifier] = useState(email ?? "admin@habeshairon.com");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (newPassword !== confirm) {
      setError("The two new passwords do not match.");
      return;
    }
    setPending(true);
    try {
      const { ok, data } = await postJson<Record<string, never>>(
        "/api/auth/change-password",
        { identifier, currentPassword, newPassword },
      );
      if (!ok) {
        setError(data.error ?? "Could not change the password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirm("");
      setDone(true);
      toast("Password changed. Keep it somewhere safe.", "success");
      window.setTimeout(() => setDone(false), 4000);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="border border-line bg-surface p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="micro text-muted">Change password</p>
        <span className="size-1.5 rounded-full bg-acid" />
      </div>

      {requireEmail ? (
        <div className="mt-4">
          <label htmlFor="change-email" className={labelClass}>
            Admin email
          </label>
          <input
            id="change-email"
            className={fieldClass}
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            type="email"
            autoComplete="username"
            required
            maxLength={160}
          />
        </div>
      ) : (
        <p className="mt-3 break-all font-mono text-[10px] text-acid">{email}</p>
      )}

      <div className="mt-4">
        <label htmlFor="change-current" className={labelClass}>
          Current password
        </label>
        <input
          id="change-current"
          className={fieldClass}
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          type="password"
          autoComplete="current-password"
          required
          maxLength={200}
        />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="change-new" className={labelClass}>
            New password
          </label>
          <input
            id="change-new"
            className={fieldClass}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={200}
            placeholder="At least 8 characters"
          />
        </div>
        <div>
          <label htmlFor="change-confirm" className={labelClass}>
            Confirm new password
          </label>
          <input
            id="change-confirm"
            className={fieldClass}
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={200}
          />
        </div>
      </div>

      <ErrorNote message={error} />

      {done ? (
        <p className="mt-4 flex items-center gap-2 border border-acid/30 bg-acid-soft p-3 text-xs text-acid">
          <CheckIcon className="size-4" />
          Password updated.
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/forgot-password"
          className="font-mono text-[8px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-acid"
        >
          Forgot current password?
        </Link>
        <button type="submit" className="btn-acid h-10" disabled={pending}>
          {pending ? "Updating…" : "Update password"}
        </button>
      </div>
    </form>
  );
}
