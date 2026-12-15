"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, SearchIcon } from "@/components/ui/Icons";

export function OrderLookup({
  initialNumber = "",
  autoFocus = false,
}: {
  initialNumber?: string;
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initialNumber);
  const [searching, setSearching] = useState(false);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = value.trim().toUpperCase();
    if (!trimmed) return;
    setSearching(true);
    router.push(`/thank-you?order=${encodeURIComponent(trimmed)}`);
    window.setTimeout(() => setSearching(false), 900);
  }

  return (
    <form onSubmit={submit} className="mt-6 w-full max-w-md">
      <label htmlFor="order-lookup" className="label">
        Order number
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
          <input
            id="order-lookup"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="HI-XXXXX-XXXXXX"
            autoFocus={autoFocus}
            autoComplete="off"
            spellCheck={false}
            className="field h-12 rounded-full py-0 pr-4 pl-10 font-mono text-xs tracking-[0.06em] uppercase"
          />
        </div>
        <button
          type="submit"
          className="btn-acid h-12 shrink-0"
          disabled={searching || !value.trim()}
        >
          {searching ? "Looking…" : "Track order"}
          <ArrowRight className="size-4" />
        </button>
      </div>
      <p className="mt-2.5 font-mono text-[8px] leading-4 tracking-[0.1em] text-muted uppercase">
        The number is on your confirmation screen after checkout.
      </p>
    </form>
  );
}
