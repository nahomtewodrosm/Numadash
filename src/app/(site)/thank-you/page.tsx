import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckIcon,
  TelegramIcon,
} from "@/components/ui/Icons";
import { OrderLookup } from "@/components/site/OrderLookup";
import { OrderProgress } from "@/components/site/OrderProgress";
import { getOrderByNumber } from "@/lib/orders";
import { formatDate, formatETB } from "@/lib/format";
import { site } from "@/lib/site";
import type { Order, OrderStatus } from "@/types/catalog";

export const metadata: Metadata = {
  title: "Order received",
  description:
    "Your Habesha Iron Fitness order is with the workshop. Track it with your order number.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const STATUS_COPY: Record<
  OrderStatus,
  { label: string; tone: string; note: string }
> = {
  pending: {
    label: "Received",
    tone: "status-pending",
    note: "The workshop is checking stock. The admin will contact you on Telegram to confirm.",
  },
  confirmed: {
    label: "Accepted",
    tone: "status-confirmed",
    note: "Stock is reserved. The admin will arrange delivery and payment with you on Telegram.",
  },
  packaged: {
    label: "Packaged",
    tone: "status-packaged",
    note: "Your equipment has been packed and is preparing to leave the workshop.",
  },
  sent: {
    label: "Sent",
    tone: "status-sent",
    note: "Your order has been sent. The workshop will keep you updated on delivery.",
  },
  delivered: {
    label: "Sent",
    tone: "status-sent",
    note: "Your order has been sent. Thank you for building with Habesha Iron.",
  },
  cancelled: {
    label: "Cancelled",
    tone: "status-cancelled",
    note: "This order was cancelled. Message the workshop on Telegram if that is a mistake.",
  },
};

interface ThankYouPageProps {
  searchParams: Promise<{ order?: string | string[] }>;
}

async function loadOrder(number: string): Promise<Order | null> {
  try {
    return await getOrderByNumber(number);
  } catch (error) {
    console.error("Could not look up the order", error);
    return null;
  }
}

export default async function ThankYouPage({ searchParams }: ThankYouPageProps) {
  const params = await searchParams;
  const raw = Array.isArray(params.order) ? params.order[0] : params.order;
  const number = (raw ?? "").trim().toUpperCase();
  const order = number ? await loadOrder(number) : null;
  const status = order ? STATUS_COPY[order.status] : null;
  const items = order?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 line-grid opacity-25" />
      <div className="pointer-events-none absolute -top-32 right-0 size-[520px] rounded-full bg-[radial-gradient(circle,rgba(200,255,0,0.14),transparent_65%)]" />

      <div className="container-page relative py-14 sm:py-20">
        <p className="micro flex items-center gap-2 text-muted">
          <Link href="/" className="transition-colors hover:text-acid">
            Home
          </Link>
          <span className="text-line-strong">/</span>
          Order
        </p>

        {order ? (
          <>
            <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
              <div>
                <p className="micro flex items-center gap-2 text-acid">
                  <span className="grid size-5 place-items-center rounded-full bg-acid text-acid-ink">
                    <CheckIcon className="size-3" />
                  </span>
                  Order received
                </p>
                <h1 className="display mt-5 text-[clamp(3.4rem,9.5vw,8.5rem)] leading-[0.72]">
                  Order in<span className="text-acid">.</span>
                  <br />
                  <span className="text-stroke">We&apos;re on it.</span>
                </h1>
                <p className="mt-6 max-w-lg text-sm leading-6 text-muted">
                  Your request is with the workshop. Keep Telegram open —
                  the admin confirms each order personally before payment or
                  delivery.
                </p>
              </div>

              <div id="order-tracking" className="border border-line bg-surface p-5 sm:p-6">
                <p className="micro text-muted">Order number</p>
                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
                  <p className="font-mono text-[clamp(1.1rem,3vw,1.5rem)] tracking-[0.04em] text-acid">
                    {order.orderNumber}
                  </p>
                  <p className="text-sm text-ink-soft">{order.customer.name}</p>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <OrderProgress
                    orderNumber={order.orderNumber}
                    initialStatus={order.status}
                    initialUpdatedAt={order.updatedAt}
                  />
                  <span className="font-mono text-[9px] tracking-[0.1em] text-muted uppercase">
                    {formatDate(order.createdAt)}
                  </span>
                </div>
                <p className="mt-4 border-t border-line pt-4 text-xs leading-5 text-muted">
                  {status?.note}
                </p>
                <Link
                  href="#order-tracking"
                  className="btn-ghost mt-4 h-10 w-full"
                >
                  Track this order
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              <div className="border border-line bg-surface">
                <div className="flex items-center justify-between border-b border-line px-5 py-4">
                  <p className="micro text-muted">Your equipment</p>
                  <p className="font-mono text-[9px] tracking-[0.1em] text-muted uppercase">
                    {items} {items === 1 ? "item" : "items"}
                  </p>
                </div>
                <ul>
                  {order.items.map((item) => (
                    <li
                      key={`${item.productId}-${item.name}`}
                      className="flex items-center gap-4 border-b border-line px-5 py-4 last:border-0"
                    >
                      <div className="size-16 shrink-0 overflow-hidden border border-line bg-paper-deep">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover grayscale"
                          />
                        ) : (
                          <span className="grid h-full w-full place-items-center font-display text-xl text-stroke-acid">
                            HI
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="display truncate text-xl leading-tight">
                          {item.name}
                        </p>
                        <p className="mt-1 font-mono text-[9px] tracking-[0.08em] text-muted uppercase">
                          {item.quantity} × {formatETB(item.price)}
                        </p>
                      </div>
                      <p className="shrink-0 font-mono text-xs text-acid">
                        {formatETB(item.price * item.quantity)}
                      </p>
                    </li>
                  ))}
                </ul>
                <div className="space-y-2 border-t border-line px-5 py-4">
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span>Subtotal</span>
                    <span className="font-mono">{formatETB(order.subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span>Delivery · {order.delivery.label}</span>
                    <span className="font-mono">
                      {order.delivery.fee > 0
                        ? formatETB(order.delivery.fee)
                        : "Free"}
                    </span>
                  </div>
                  <div className="flex items-end justify-between border-t border-line pt-3">
                    <span className="micro text-ink-soft">Total</span>
                    <span className="font-mono text-lg text-acid">
                      {formatETB(order.total)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="border border-line bg-surface p-5 sm:p-6">
                  <p className="micro text-muted">Confirmation details</p>
                  <dl className="mt-4 space-y-3">
                    {[
                      ["Name", order.customer.name],
                      ["Phone", order.customer.phone],
                      ["Telegram", order.customer.telegram],
                      [
                        "Delivery",
                        order.delivery.estimate || order.delivery.label,
                      ],
                      ["Placed", formatDate(order.createdAt)],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="flex items-start justify-between gap-4 border-b border-line/70 pb-3 last:border-0 last:pb-0"
                      >
                        <dt className="font-mono text-[9px] tracking-[0.1em] text-muted uppercase">
                          {label}
                        </dt>
                        <dd className="text-right text-xs text-ink-soft">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  {order.note ? (
                    <p className="mt-4 border border-line bg-paper-deep p-3 text-xs leading-5 text-muted">
                      <span className="micro mr-2 text-acid">Note</span>
                      {order.note}
                    </p>
                  ) : null}
                </div>

                <div className="border border-acid/30 bg-acid-soft p-5 sm:p-6">
                  <TelegramIcon className="size-5 text-acid" />
                  <p className="display mt-3 text-2xl">Next: Telegram.</p>
                  <p className="mt-2 text-xs leading-5 text-ink-soft">
                    The admin will confirm stock and arrange delivery. If you
                    have not heard back within a day, message the workshop
                    directly.
                  </p>
                  <a
                    href={site.telegram}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-acid mt-4 h-10 w-full"
                  >
                    Open {site.telegramHandle}
                    <ArrowUpRight className="size-3.5" />
                  </a>
                </div>

                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-ink-soft uppercase transition-colors hover:text-acid"
                >
                  Keep shopping
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </>
        ) : (
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="micro flex items-center gap-2 text-acid">
                <span className="size-1.5 rounded-full bg-acid pulse-dot" />
                {number ? "Order not found" : "Track your build"}
              </p>
              <h1 className="display mt-5 text-[clamp(3.4rem,9.5vw,8.5rem)] leading-[0.72]">
                {number ? (
                  <>
                    Nothing under
                    <br />
                    <span className="text-stroke">that number.</span>
                  </>
                ) : (
                  <>
                    Thanks for
                    <br />
                    <span className="text-acid">the order.</span>
                  </>
                )}
              </h1>
              <p className="mt-6 max-w-lg text-sm leading-6 text-muted">
                {number
                  ? "We could not find an order with that number. Check the confirmation screen or message the workshop on Telegram and we will look it up for you."
                  : "Paste the order number from your confirmation screen to see its status and details."}
              </p>
              <OrderLookup initialNumber={number} autoFocus />
              <div className="mt-6 flex flex-wrap gap-2">
                <Link href="/shop" className="btn-ghost">
                  Back to the shop
                </Link>
                <a
                  href={site.telegram}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost"
                >
                  <TelegramIcon className="size-4" />
                  Ask on Telegram
                </a>
              </div>
            </div>

            <div className="relative border border-line bg-surface p-6 sm:p-8">
              <div className="absolute top-4 right-4 font-mono text-[9px] tracking-[0.12em] text-muted">
                [HI / ORDER]
              </div>
              <p className="display text-6xl leading-[0.8] text-stroke-acid">
                HI
              </p>
              <p className="mt-6 font-mono text-[9px] leading-5 tracking-[0.12em] text-muted uppercase">
                Order numbers look like
                <br />
                <span className="text-acid">HI-XXXXX-XXXXXX</span>
              </p>
              <ol className="mt-6 space-y-4">
                {[
                  ["01", "Submit", "Send your cart and contact details."],
                  ["02", "Confirm", "The admin checks stock on Telegram."],
                  ["03", "Deliver", "Arrange payment and delivery directly."],
                ].map(([step, label, copy]) => (
                  <li key={step} className="flex gap-3">
                    <span className="font-mono text-[9px] text-acid">{step}</span>
                    <div>
                      <p className="font-mono text-[9px] tracking-[0.12em] text-ink-soft uppercase">
                        {label}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-muted">{copy}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
