"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { ArrowUpRight } from "@/components/ui/Icons";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  telegram: "",
  message: "",
};

export function ContactForm() {
  const toast = useToast();
  const [form, setForm] = useState(initialForm);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const update = (key: keyof typeof form) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => setForm((current) => ({ ...current, [key]: event.target.value }));

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(payload.error ?? "Could not send the message.");
        toast(payload.error ?? "Could not send the message.", "error");
        return;
      }

      setForm(initialForm);
      setDone(true);
      toast("Message sent. We will get back to you on Telegram or phone.", "success");
    } catch {
      setError("Network error. Please try again.");
      toast("Network error. Please try again.", "error");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="panel flex min-h-[320px] flex-col items-start justify-between p-6 sm:p-8">
        <div>
          <span className="chip border-acid/40 bg-acid-soft text-acid">
            Message received
          </span>
          <h3 className="display mt-5 text-4xl sm:text-5xl">
            WE&apos;LL TALK
            <br />
            <span className="text-acid">SOON.</span>
          </h3>
          <p className="mt-4 max-w-sm text-sm leading-6 text-muted">
            Your message landed in the admin dashboard. For a faster reply,
            message us directly on Telegram.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDone(false)}
          className="btn-ghost mt-8"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="panel p-5 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <p className="micro text-muted">Send a message</p>
        <span className="size-1.5 rounded-full bg-acid pulse-dot" />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="label">
            Name *
          </label>
          <input
            id="contact-name"
            className="field"
            value={form.name}
            onChange={update("name")}
            required
            maxLength={120}
            autoComplete="name"
            placeholder="Your name"
          />
        </div>
        <div>
          <label htmlFor="contact-phone" className="label">
            Phone
          </label>
          <input
            id="contact-phone"
            className="field"
            value={form.phone}
            onChange={update("phone")}
            maxLength={40}
            inputMode="tel"
            autoComplete="tel"
            placeholder="+251 …"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="label">
            Email
          </label>
          <input
            id="contact-email"
            type="email"
            className="field"
            value={form.email}
            onChange={update("email")}
            maxLength={160}
            autoComplete="email"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label htmlFor="contact-telegram" className="label">
            Telegram
          </label>
          <input
            id="contact-telegram"
            className="field"
            value={form.telegram}
            onChange={update("telegram")}
            maxLength={80}
            placeholder="@username"
          />
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="contact-message" className="label">
          Message *
        </label>
        <textarea
          id="contact-message"
          className="field min-h-32 resize-y"
          value={form.message}
          onChange={update("message")}
          required
          maxLength={3000}
          placeholder="Tell us what you need — equipment, quantities, delivery…"
        />
      </div>

      {error ? (
        <p role="alert" className="mt-3 text-xs text-danger">
          {error}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[230px] font-mono text-[9px] leading-4 tracking-[0.1em] text-muted uppercase">
          Email, phone or Telegram — at least one so we can reply.
        </p>
        <button type="submit" className="btn-acid" disabled={sending}>
          {sending ? "Sending…" : "Send message"}
          <ArrowUpRight className="size-4" />
        </button>
      </div>
    </form>
  );
}
