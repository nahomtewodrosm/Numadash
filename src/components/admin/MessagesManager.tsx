"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { useToast } from "@/components/ui/Toast";
import { MessageStatusPill } from "@/components/admin/StatusPill";
import {
  ArrowUpRight,
  MessageIcon,
  SearchIcon,
  TelegramIcon,
} from "@/components/ui/Icons";
import { formatDateTime, timeAgo } from "@/lib/format";
import type { ContactMessage } from "@/types/catalog";

type Filter = "all" | "new" | "replied";

const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "All" },
  { value: "new", label: "New" },
  { value: "replied", label: "Replied" },
];

function telegramUser(value: string): string {
  return value
    .replace(/^https?:\/\/(www\.)?t\.me\//i, "")
    .replace(/^@+/, "")
    .replace(/\/+$/, "");
}

export function MessagesManager({
  initialMessages,
}: {
  initialMessages: ContactMessage[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [messages, setMessages] = useState(initialMessages);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState("");

  const counts = useMemo(() => {
    const base: Record<Filter, number> = {
      all: messages.length,
      new: 0,
      replied: 0,
    };
    for (const message of messages) base[message.status] += 1;
    return base;
  }, [messages]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return messages.filter((message) => {
      if (filter !== "all" && message.status !== filter) return false;
      if (!search) return true;
      return `${message.name} ${message.email} ${message.phone} ${message.telegram} ${message.message}`
        .toLowerCase()
        .includes(search);
    });
  }, [messages, filter, query]);

  async function sendReply(message: ContactMessage) {
    const reply = (drafts[message.id] ?? message.reply).trim();
    if (reply.length < 2) {
      toast("Write a reply first.", "error");
      return;
    }

    setSavingId(message.id);
    try {
      const response = await fetch(`/api/contact/${message.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reply }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        message?: ContactMessage;
      };

      if (!response.ok || !payload.message) {
        toast(payload.error ?? "Could not save the reply.", "error");
        return;
      }

      setMessages((current) =>
        current.map((item) =>
          item.id === payload.message!.id ? payload.message! : item,
        ),
      );
      setDrafts((current) => ({ ...current, [message.id]: reply }));
      toast("Reply saved. Send it on Telegram or email below.", "success");
      router.refresh();
    } catch {
      toast("Network error. Please try again.", "error");
    } finally {
      setSavingId("");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="micro flex items-center gap-2 text-acid">
            <span className="size-1.5 rounded-full bg-acid pulse-dot" />
            Inbox / {String(messages.length).padStart(2, "0")}
          </p>
          <h1 className="display mt-4 text-[clamp(2.9rem,6.5vw,5.2rem)] leading-[0.75]">
            The
            <br />
            <span className="text-stroke">inbox.</span>
          </h1>
        </div>
        <div className="grid grid-cols-3 gap-px border border-line bg-line">
          {[
            ["Total", counts.all],
            ["New", counts.new],
            ["Replied", counts.replied],
          ].map(([label, value]) => (
            <div key={label} className="bg-surface px-4 py-3 text-center">
              <p className="font-mono text-[7px] tracking-[0.1em] text-muted uppercase">
                {label}
              </p>
              <p
                className={clsx(
                  "mt-1 font-mono text-lg",
                  label === "New" && Number(value) > 0
                    ? "text-[#ffd352]"
                    : label === "Replied"
                      ? "text-acid"
                      : "text-ink",
                )}
              >
                {String(value).padStart(2, "0")}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 border-y border-line py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              className="chip"
              data-active={filter === item.value}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
              <span className="ml-1 opacity-60">{counts[item.value]}</span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <label htmlFor="message-search" className="sr-only">
            Search messages
          </label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted" />
          <input
            id="message-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name, message, contact…"
            className="field h-9 rounded-full py-0 pl-9 text-xs"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 border border-dashed border-line-strong p-10 text-center">
          <MessageIcon className="mx-auto size-8 text-muted" />
          <p className="display mt-4 text-3xl">Inbox zero.</p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
            {messages.length === 0
              ? "Messages from the website contact form land here."
              : "No message matches that filter or search."}
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {filtered.map((message) => {
            const replyValue = drafts[message.id] ?? message.reply;
            const busy = savingId === message.id;
            const tgUser = telegramUser(message.telegram);
            const telegramShare = tgUser
              ? `https://t.me/${tgUser}${
                  replyValue.trim()
                    ? `?text=${encodeURIComponent(replyValue.trim())}`
                    : ""
                }`
              : "";
            const emailReply = message.email
              ? `mailto:${message.email}?subject=${encodeURIComponent(
                  "Habesha Iron Fitness — your message",
                )}&body=${encodeURIComponent(replyValue.trim())}`
              : "";

            return (
              <article
                key={message.id}
                className={clsx(
                  "border bg-surface",
                  message.status === "new"
                    ? "border-[#ffd352]/30"
                    : "border-line",
                )}
              >
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="display text-lg leading-none">{message.name}</p>
                    <MessageStatusPill status={message.status} />
                    <span className="font-mono text-[8px] tracking-[0.08em] text-muted uppercase">
                      {formatDateTime(message.createdAt)}
                    </span>
                  </div>
                  <span className="font-mono text-[8px] tracking-[0.08em] text-muted uppercase">
                    {timeAgo(message.createdAt)}
                  </span>
                </header>

                <div className="grid gap-5 px-4 py-4 sm:px-5 lg:grid-cols-[1fr_1.1fr]">
                  <div>
                    <p className="micro text-muted">Message</p>
                    <p className="mt-2 whitespace-pre-line text-[13px] leading-6 text-ink-soft">
                      {message.message}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {message.telegram ? (
                        <a
                          href={`https://t.me/${tgUser}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 font-mono text-[8px] tracking-[0.08em] text-ink-soft uppercase transition-colors hover:border-acid hover:text-acid"
                        >
                          <TelegramIcon className="size-3" />
                          {message.telegram}
                        </a>
                      ) : null}
                      {message.email ? (
                        <a
                          href={`mailto:${message.email}`}
                          className="rounded-full border border-line px-2.5 py-1 font-mono text-[8px] tracking-[0.08em] text-ink-soft uppercase transition-colors hover:border-acid hover:text-acid"
                        >
                          {message.email}
                        </a>
                      ) : null}
                      {message.phone ? (
                        <a
                          href={`tel:${message.phone.replace(/\s+/g, "")}`}
                          className="rounded-full border border-line px-2.5 py-1 font-mono text-[8px] tracking-[0.08em] text-ink-soft uppercase transition-colors hover:border-acid hover:text-acid"
                        >
                          {message.phone}
                        </a>
                      ) : null}
                    </div>
                  </div>

                  <div className="border-t border-line pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="micro text-muted">Your reply</p>
                      {message.repliedAt ? (
                        <span className="font-mono text-[8px] text-acid uppercase">
                          Saved {timeAgo(message.repliedAt)}
                        </span>
                      ) : null}
                    </div>
                    <textarea
                      value={replyValue}
                      onChange={(event) =>
                        setDrafts((current) => ({
                          ...current,
                          [message.id]: event.target.value,
                        }))
                      }
                      maxLength={3000}
                      placeholder="Write the reply the customer should receive…"
                      className="field mt-2 min-h-24 resize-y text-xs leading-5"
                      aria-label={`Reply to ${message.name}`}
                    />

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => sendReply(message)}
                        disabled={busy || replyValue.trim().length < 2}
                        className="btn-acid h-9"
                      >
                        {busy ? "Saving…" : message.reply ? "Update reply" : "Save reply"}
                      </button>

                      <div className="flex flex-wrap gap-1.5">
                        {telegramShare ? (
                          <a
                            href={telegramShare}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-acid/40 bg-acid-soft px-3 font-mono text-[8px] tracking-[0.1em] text-acid uppercase transition-colors hover:bg-acid hover:text-acid-ink"
                          >
                            <TelegramIcon className="size-3" />
                            Send on Telegram
                            <ArrowUpRight className="size-3" />
                          </a>
                        ) : null}
                        {emailReply ? (
                          <a
                            href={emailReply}
                            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 font-mono text-[8px] tracking-[0.1em] text-ink-soft uppercase transition-colors hover:border-acid hover:text-acid"
                          >
                            Email
                            <ArrowUpRight className="size-3" />
                          </a>
                        ) : null}
                      </div>
                    </div>
                    <p className="mt-2 font-mono text-[8px] leading-4 tracking-[0.08em] text-muted uppercase">
                      Save records the reply. Telegram and email open a
                      pre-filled chat so you can send it yourself.
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
