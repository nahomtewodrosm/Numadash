"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useReducedMotion } from "framer-motion";
import { StatusPill } from "@/components/admin/StatusPill";
import {
  ArrowRight,
  ArrowUpRight,
  BoxIcon,
  MessageIcon,
  PlusIcon,
  ReceiptIcon,
} from "@/components/ui/Icons";
import {
  formatDateTime,
  formatETB,
  formatNumber,
  timeAgo,
} from "@/lib/format";
import type { AdminStats } from "@/types/catalog";

function Counter({ value, money = false }: { value: number; money?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const render = (next: number) =>
      money ? formatETB(next) : formatNumber(next);

    if (reduceMotion) {
      node.textContent = render(value);
      return;
    }

    const state = { value: 0 };
    const tween = gsap.to(state, {
      value,
      duration: 1.35,
      ease: "power3.out",
      onUpdate: () => {
        node.textContent = render(Math.round(state.value));
      },
    });

    return () => {
      tween.kill();
    };
  }, [value, money, reduceMotion]);

  return <span ref={ref}>{money ? formatETB(value) : formatNumber(value)}</span>;
}

function KpiCard({
  label,
  value,
  note,
  money = false,
  accent = false,
}: {
  label: string;
  value: number;
  note: string;
  money?: boolean;
  accent?: boolean;
}) {
  return (
    <div
      className={`stat-reveal relative overflow-hidden border p-4 sm:p-5 ${
        accent ? "border-acid/30 bg-acid-soft" : "border-line bg-surface"
      }`}
    >
      <p className="micro text-muted">{label}</p>
      <p
        className={`mt-3 font-mono text-[clamp(1.35rem,2.6vw,2rem)] leading-none tracking-[-0.02em] ${
          accent ? "text-acid" : "text-ink"
        }`}
      >
        <Counter value={value} money={money} />
      </p>
      <p className="mt-2.5 font-mono text-[8px] leading-4 tracking-[0.1em] text-muted uppercase">
        {note}
      </p>
    </div>
  );
}

export function StatsOverview({ stats }: { stats: AdminStats }) {
  const root = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    const context = gsap.context(() => {
      gsap.from(".stat-reveal", {
        y: 18,
        opacity: 0,
        duration: 0.6,
        stagger: 0.06,
        ease: "power2.out",
      });
      gsap.from(".chart-bar", {
        scaleY: 0,
        transformOrigin: "bottom",
        duration: 0.9,
        stagger: 0.05,
        ease: "power3.out",
        delay: 0.25,
      });
      gsap.from(".row-reveal", {
        opacity: 0,
        y: 12,
        duration: 0.5,
        stagger: 0.04,
        ease: "power2.out",
        delay: 0.35,
      });
    }, root);

    return () => context.revert();
  }, [reduceMotion]);

  const maxRevenue = Math.max(
    ...stats.lastSevenDays.map((day) => day.revenue),
    1,
  );
  const maxProduct = Math.max(
    ...stats.topProducts.map((product) => product.quantity),
    1,
  );
  const needsAttention = stats.orders.pending + stats.messages.unread;
  const today = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const ledger: Array<{ label: string; revenue: number; items: number }> = [
    {
      label: "Today",
      revenue: stats.revenue.today,
      items: stats.itemsSold.today,
    },
    {
      label: "This week",
      revenue: stats.revenue.week,
      items: stats.itemsSold.week,
    },
    {
      label: "This month",
      revenue: stats.revenue.month,
      items: stats.itemsSold.month,
    },
    {
      label: "Lifetime",
      revenue: stats.totalRevenue,
      items: stats.itemsSold.total,
    },
  ];

  return (
    <div ref={root}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="micro flex items-center gap-2 text-acid">
            <span className="size-1.5 rounded-full bg-acid pulse-dot" />
            Overview / live
          </p>
          <h1 className="display mt-4 text-[clamp(2.9rem,6.5vw,5.4rem)] leading-[0.75]">
            The floor
            <br />
            <span className="text-stroke">report.</span>
          </h1>
        </div>
        <div className="text-left sm:text-right">
          <p className="font-mono text-[9px] tracking-[0.12em] text-muted uppercase">
            {today}
          </p>
          <p className="mt-1 font-mono text-[9px] tracking-[0.12em] text-muted uppercase">
            Addis Ababa · EAT
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/admin/products/new" className="btn-acid h-9">
              <PlusIcon className="size-3.5" />
              Add product
            </Link>
            <Link href="/admin/orders" className="btn-ghost h-9">
              Orders
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {needsAttention > 0 ? (
        <div className="stat-reveal mt-8 flex flex-col gap-4 border border-acid/30 bg-acid-soft p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 size-1.5 shrink-0 rounded-full bg-acid pulse-dot" />
            <p className="text-xs leading-5 text-ink-soft">
              <span className="font-semibold text-acid">Needs attention:</span>{" "}
              {stats.orders.pending} pending{" "}
              {stats.orders.pending === 1 ? "order" : "orders"} and{" "}
              {stats.messages.unread} unread{" "}
              {stats.messages.unread === 1 ? "message" : "messages"}.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link href="/admin/orders" className="btn-acid h-9">
              <ReceiptIcon className="size-3.5" />
              Review orders
            </Link>
            <Link href="/admin/messages" className="btn-ghost h-9">
              <MessageIcon className="size-3.5" />
              Messages
            </Link>
          </div>
        </div>
      ) : null}

      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total revenue"
          value={stats.totalRevenue}
          note={`${
            stats.orders.confirmed +
            stats.orders.packaged +
            stats.orders.sent +
            stats.orders.delivered
          } progressed orders`}
          money
          accent
        />
        <KpiCard
          label="Items sold"
          value={stats.itemsSold.total}
          note="Units across confirmed & delivered orders"
        />
        <KpiCard
          label="Pending orders"
          value={stats.orders.pending}
          note={`${stats.orders.total} orders all time`}
        />
        <KpiCard
          label="Unread messages"
          value={stats.messages.unread}
          note={`${stats.messages.total} messages all time`}
        />
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <section className="border border-line bg-surface">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <p className="micro text-muted">Ledger</p>
              <h2 className="display mt-1 text-2xl">Revenue &amp; units</h2>
            </div>
            <span className="font-mono text-[8px] tracking-[0.12em] text-muted uppercase">
              ETB
            </span>
          </div>

          <div className="grid grid-cols-[1fr_auto_auto] gap-x-4 border-b border-line px-5 py-2.5">
            <span className="font-mono text-[8px] tracking-[0.12em] text-muted uppercase">
              Period
            </span>
            <span className="text-right font-mono text-[8px] tracking-[0.12em] text-muted uppercase">
              Revenue
            </span>
            <span className="w-12 text-right font-mono text-[8px] tracking-[0.12em] text-muted uppercase">
              Units
            </span>
          </div>

          {ledger.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-[1fr_auto_auto] items-center gap-x-4 border-b border-line px-5 py-3.5 last:border-0"
            >
              <span className="font-mono text-[9px] tracking-[0.1em] text-ink-soft uppercase">
                {row.label}
              </span>
              <span className="font-mono text-sm text-acid">
                <Counter value={row.revenue} money />
              </span>
              <span className="w-12 text-right font-mono text-sm text-ink-soft">
                <Counter value={row.items} />
              </span>
            </div>
          ))}

          <div className="grid grid-cols-3 gap-px border-t border-line bg-line">
            {[
              ["Average order", formatETB(stats.averageOrderValue)],
              ["Customers", formatNumber(stats.uniqueCustomers)],
              ["Low stock", formatNumber(stats.products.lowStock)],
            ].map(([label, value]) => (
              <div key={label} className="bg-surface px-4 py-3">
                <p className="font-mono text-[7px] tracking-[0.1em] text-muted uppercase">
                  {label}
                </p>
                <p className="mt-1.5 font-mono text-[11px] text-ink-soft">
                  {value}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="border border-line bg-surface">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <p className="micro text-muted">Last 7 days</p>
              <h2 className="display mt-1 text-2xl">Daily revenue</h2>
            </div>
            <span className="font-mono text-[8px] tracking-[0.12em] text-muted uppercase">
              Confirmed only
            </span>
          </div>

          <div className="flex h-[248px] items-end gap-2 px-5 pt-6 pb-3 sm:gap-3">
            {stats.lastSevenDays.map((day, index) => {
              const height = Math.max(4, (day.revenue / maxRevenue) * 100);
              return (
                <div
                  key={day.date}
                  className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <span className="font-mono text-[8px] text-muted opacity-0 transition-opacity group-hover:opacity-100">
                    {day.revenue > 0 ? formatETB(day.revenue) : "—"}
                  </span>
                  <div className="relative flex w-full flex-1 items-end">
                    <div
                      className="chart-bar w-full bg-acid/80 transition-colors group-hover:bg-acid"
                      style={{ height: `${height}%` }}
                      title={`${day.label}: ${formatETB(day.revenue)} · ${day.items} units`}
                    />
                    {index === stats.lastSevenDays.length - 1 ? (
                      <span className="absolute -top-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-acid" />
                    ) : null}
                  </div>
                  <span className="font-mono text-[7px] tracking-[0.06em] text-muted uppercase">
                    {day.label.split(" ")[0]}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between border-t border-line px-5 py-3">
            <p className="font-mono text-[8px] tracking-[0.1em] text-muted uppercase">
              {formatNumber(
                stats.lastSevenDays.reduce((sum, day) => sum + day.items, 0),
              )}{" "}
              units this week
            </p>
            <p className="font-mono text-[9px] text-acid">
              {formatETB(
                stats.lastSevenDays.reduce((sum, day) => sum + day.revenue, 0),
              )}
            </p>
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="border border-line bg-surface">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <p className="micro text-muted">Leaderboard</p>
              <h2 className="display mt-1 text-2xl">Top equipment</h2>
            </div>
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1.5 font-mono text-[8px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-acid"
            >
              Products
              <ArrowUpRight className="size-3" />
            </Link>
          </div>

          {stats.topProducts.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <BoxIcon className="mx-auto size-7 text-muted" />
              <p className="mt-3 text-xs text-muted">
                No confirmed sales yet. The leaderboard fills as orders are
                confirmed.
              </p>
            </div>
          ) : (
            <ol>
              {stats.topProducts.map((product, index) => (
                <li
                  key={product.productId}
                  className="row-reveal border-b border-line px-5 py-3.5 last:border-0"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="min-w-0 truncate text-xs text-ink-soft">
                      <span className="mr-2 font-mono text-[8px] text-acid">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {product.name}
                    </p>
                    <p className="shrink-0 font-mono text-[10px] text-acid">
                      {product.quantity} u
                    </p>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="h-1 flex-1 bg-line">
                      <div
                        className="h-full bg-acid"
                        style={{
                          width: `${Math.max(4, (product.quantity / maxProduct) * 100)}%`,
                        }}
                      />
                    </div>
                    <span className="w-20 shrink-0 text-right font-mono text-[8px] text-muted">
                      {formatETB(product.revenue)}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="border border-line bg-surface">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <p className="micro text-muted">Latest</p>
              <h2 className="display mt-1 text-2xl">Recent orders</h2>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1.5 font-mono text-[8px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-acid"
            >
              All orders
              <ArrowRight className="size-3" />
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <ReceiptIcon className="mx-auto size-7 text-muted" />
              <p className="mt-3 text-xs text-muted">
                No orders yet. Share the shop link on Telegram to get the
                first one in.
              </p>
            </div>
          ) : (
            <ul>
              {stats.recentOrders.map((order) => (
                <li
                  key={order.id}
                  className="row-reveal border-b border-line px-5 py-3.5 last:border-0"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-[10px] tracking-[0.04em] text-ink-soft">
                      {order.orderNumber}
                    </p>
                    <StatusPill status={order.status} />
                  </div>
                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                    <p className="min-w-0 truncate text-xs text-muted">
                      {order.customer.name} ·{" "}
                      {order.items.reduce((sum, item) => sum + item.quantity, 0)}{" "}
                      units
                    </p>
                    <p className="font-mono text-xs text-acid">
                      {formatETB(order.total)}
                    </p>
                  </div>
                  <p
                    className="mt-1 font-mono text-[8px] tracking-[0.08em] text-muted/70 uppercase"
                    title={formatDateTime(order.createdAt)}
                  >
                    {timeAgo(order.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          {
            href: "/admin/products",
            label: "Manage products",
            value: `${stats.products.active}/${stats.products.total} active`,
            icon: BoxIcon,
          },
          {
            href: "/admin/orders",
            label: "Open orders",
            value: `${stats.orders.pending} pending`,
            icon: ReceiptIcon,
          },
          {
            href: "/admin/messages",
            label: "Inbox",
            value: `${stats.messages.unread} unread`,
            icon: MessageIcon,
          },
        ].map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className="group flex items-center justify-between gap-4 border border-line bg-surface p-4 transition-colors hover:border-acid/40"
            >
              <span className="flex items-center gap-3">
                <Icon className="size-4 text-acid" />
                <span>
                  <span className="block font-mono text-[9px] tracking-[0.1em] text-ink-soft uppercase">
                    {link.label}
                  </span>
                  <span className="mt-1 block font-mono text-[8px] tracking-[0.08em] text-muted uppercase">
                    {link.value}
                  </span>
                </span>
              </span>
              <ArrowUpRight className="size-4 text-muted transition-colors group-hover:text-acid" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
