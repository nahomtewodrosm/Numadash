"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { useToast } from "@/components/ui/Toast";
import { StatusPill } from "@/components/admin/StatusPill";
import {
  ArrowUpRight,
  CheckIcon,
  SearchIcon,
  TelegramIcon,
} from "@/components/ui/Icons";
import { formatDateTime, formatETB } from "@/lib/format";
import type { Order, OrderStatus } from "@/types/catalog";

const FILTERS: Array<{ value: "all" | OrderStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "packaged", label: "Packaged" },
  { value: "sent", label: "Sent" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

function telegramUrl(value: string): string {
  const handle = value
    .replace(/^https?:\/\/(www\.)?t\.me\//i, "")
    .replace(/^@+/, "")
    .replace(/\/+$/, "");
  return handle ? `https://t.me/${handle}` : "";
}

export function OrdersManager({ initialOrders }: { initialOrders: Order[] }) {
  const router = useRouter();
  const toast = useToast();
  const [orders, setOrders] = useState(initialOrders);
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [query, setQuery] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const counts = useMemo(() => {
    const base: Record<string, number> = { all: orders.length };
    for (const order of orders) {
      base[order.status] = (base[order.status] ?? 0) + 1;
    }
    return base;
  }, [orders]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (filter !== "all" && order.status !== filter) return false;
      if (!search) return true;
      return `${order.orderNumber} ${order.customer.name} ${order.customer.phone} ${order.customer.telegram}`
        .toLowerCase()
        .includes(search);
    });
  }, [orders, filter, query]);

  async function setStatus(order: Order, status: OrderStatus) {
    if (status === "cancelled") {
      const verb =
        order.status !== "pending"
          ? "Cancel this order and return the units to stock?"
          : "Cancel this order?";
      if (!window.confirm(verb)) return;
    }

    setUpdatingId(order.id);
    try {
      const response = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        order?: Order;
      };

      if (!response.ok || !payload.order) {
        toast(payload.error ?? "Could not update the order.", "error");
        return;
      }

      setOrders((current) =>
        current.map((item) =>
          item.id === payload.order!.id ? payload.order! : item,
        ),
      );
      toast(
        status === "confirmed"
          ? "Order confirmed. Stock reserved."
          : status === "delivered"
            ? "Order marked delivered."
            : status === "packaged"
              ? "Order marked packaged."
              : status === "sent"
                ? "Order marked sent."
                : status === "cancelled"
                  ? "Order cancelled."
                  : "Order updated.",
        "success",
      );
      router.refresh();
    } catch {
      toast("Network error. Please try again.", "error");
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="micro flex items-center gap-2 text-acid">
            <span className="size-1.5 rounded-full bg-acid pulse-dot" />
            Orders / {String(orders.length).padStart(2, "0")}
          </p>
          <h1 className="display mt-4 text-[clamp(2.9rem,6.5vw,5.2rem)] leading-[0.75]">
            The order
            <br />
            <span className="text-stroke">book.</span>
          </h1>
        </div>
        <div className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
          {(
            [
              "pending",
              "confirmed",
              "packaged",
              "sent",
              "delivered",
              "cancelled",
            ] as const
          ).map((status) => (
              <div key={status} className="bg-surface px-4 py-3">
                <p className="font-mono text-[7px] tracking-[0.1em] text-muted uppercase">
                  {status}
                </p>
                <p
                  className={clsx(
                    "mt-1 font-mono text-lg",
                    status === "pending" && counts[status] > 0
                      ? "text-[#ffd352]"
                      : status === "confirmed" ||
                          status === "packaged" ||
                          status === "sent"
                        ? "text-acid"
                        : status === "cancelled"
                          ? "text-danger"
                          : "text-ink",
                  )}
                >
                  {String(counts[status] ?? 0).padStart(2, "0")}
                </p>
              </div>
            ))}
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 border-y border-line py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="hide-scrollbar flex items-center gap-1.5 overflow-x-auto">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              className="chip shrink-0"
              data-active={filter === item.value}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
              <span className="ml-1 opacity-60">
                {counts[item.value] ?? 0}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <label htmlFor="order-search" className="sr-only">
            Search orders
          </label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted" />
          <input
            id="order-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Order number, name, phone…"
            className="field h-9 rounded-full py-0 pl-9 text-xs"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 border border-dashed border-line-strong p-10 text-center">
          <p className="display text-3xl">No orders here.</p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
            {orders.length === 0
              ? "When a customer submits the cart, the order lands here for confirmation."
              : "No order matches that filter or search."}
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {filtered.map((order) => {
            const busy = updatingId === order.id;
            const tg = telegramUrl(order.customer.telegram);
            const units = order.items.reduce(
              (sum, item) => sum + item.quantity,
              0,
            );

            return (
              <article
                key={order.id}
                className={clsx(
                  "border bg-surface transition-opacity",
                  order.status === "pending"
                    ? "border-[#ffd352]/30"
                    : "border-line",
                  busy && "opacity-60",
                )}
              >
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="font-mono text-xs tracking-[0.04em] text-ink">
                      {order.orderNumber}
                    </p>
                    <span className="text-sm text-ink-soft">
                      {order.customer.name}
                    </span>
                    <StatusPill status={order.status} />
                    {order.status === "pending" ? (
                      <span className="font-mono text-[8px] tracking-[0.1em] text-[#ffd352] uppercase">
                        Needs confirmation
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-[8px] tracking-[0.08em] text-muted uppercase">
                      {formatDateTime(order.createdAt)}
                    </span>
                    <span className="font-mono text-sm text-acid">
                      {formatETB(order.total)}
                    </span>
                  </div>
                </header>

                <div className="grid gap-5 px-4 py-4 sm:px-5 lg:grid-cols-[1.1fr_1fr_auto]">
                  <div>
                    <p className="micro text-muted">Customer</p>
                    <p className="mt-2 text-sm text-ink">{order.customer.name}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <a
                        href={`tel:${order.customer.phone.replace(/\s+/g, "")}`}
                        className="font-mono text-[10px] text-muted transition-colors hover:text-acid"
                      >
                        {order.customer.phone}
                      </a>
                      {tg ? (
                        <a
                          href={tg}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[10px] text-acid transition-opacity hover:opacity-75"
                        >
                          <TelegramIcon className="size-3" />
                          {order.customer.telegram}
                        </a>
                      ) : null}
                    </div>
                    <p className="mt-2 font-mono text-[8px] tracking-[0.08em] text-muted uppercase">
                      {order.delivery.label}
                      {order.delivery.estimate
                        ? ` · ${order.delivery.estimate}`
                        : ""}
                    </p>
                    {order.note ? (
                      <p className="mt-2 border-l border-acid/40 pl-2.5 text-[11px] leading-5 text-muted">
                        {order.note}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <p className="micro text-muted">Items</p>
                      <p className="font-mono text-[8px] text-muted uppercase">
                        {units} units
                      </p>
                    </div>
                    <ul className="mt-2 space-y-1.5">
                      {order.items.map((item) => (
                        <li
                          key={`${item.productId}-${item.name}`}
                          className="flex items-baseline justify-between gap-3 text-[11px]"
                        >
                          <span className="min-w-0 truncate text-ink-soft">
                            <span className="font-mono text-[9px] text-acid">
                              {item.quantity}×
                            </span>{" "}
                            {item.name}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] text-muted">
                            {formatETB(item.price * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2 border-t border-line pt-2 font-mono text-[8px] tracking-[0.08em] text-muted uppercase">
                      Subtotal {formatETB(order.subtotal)} · Delivery{" "}
                      {order.delivery.fee > 0
                        ? formatETB(order.delivery.fee)
                        : "free"}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-start gap-2 lg:w-44 lg:flex-col">
                    {order.status === "pending" ? (
                      <button
                        type="button"
                        onClick={() => setStatus(order, "confirmed")}
                        disabled={busy}
                        className="btn-acid h-9 w-full"
                      >
                        <CheckIcon className="size-3.5" />
                        {busy ? "Saving…" : "Confirm order"}
                      </button>
                    ) : null}

                    {order.status === "confirmed" ? (
                      <button
                        type="button"
                        onClick={() => setStatus(order, "packaged")}
                        disabled={busy}
                        className="btn-acid h-9 w-full"
                      >
                        <CheckIcon className="size-3.5" />
                        {busy ? "Saving…" : "Mark packaged"}
                      </button>
                    ) : null}

                    {order.status === "packaged" ? (
                      <button
                        type="button"
                        onClick={() => setStatus(order, "sent")}
                        disabled={busy}
                        className="btn-acid h-9 w-full"
                      >
                        <CheckIcon className="size-3.5" />
                        {busy ? "Saving…" : "Mark sent"}
                      </button>
                    ) : null}

                    {order.status === "cancelled" ? (
                      <button
                        type="button"
                        onClick={() => setStatus(order, "pending")}
                        disabled={busy}
                        className="btn-ghost h-9 w-full"
                      >
                        Reopen order
                      </button>
                    ) : null}

                    {order.status === "pending" ||
                    order.status === "confirmed" ||
                    order.status === "packaged" ? (
                      <button
                        type="button"
                        onClick={() => setStatus(order, "cancelled")}
                        disabled={busy}
                        className="inline-flex h-9 w-full items-center justify-center rounded-full border border-line px-3 font-mono text-[8px] tracking-[0.12em] text-muted uppercase transition-colors hover:border-danger/40 hover:text-danger disabled:opacity-50"
                      >
                        Cancel order
                      </button>
                    ) : null}

                    {tg ? (
                      <a
                        href={tg}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-line px-3 font-mono text-[8px] tracking-[0.12em] text-ink-soft uppercase transition-colors hover:border-acid hover:text-acid"
                      >
                        Message
                        <ArrowUpRight className="size-3" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="mt-5 font-mono text-[8px] leading-4 tracking-[0.1em] text-muted uppercase">
        Confirming an order reserves stock. Cancelling a progressed order puts
        the units back on the rack.
      </p>
    </div>
  );
}
