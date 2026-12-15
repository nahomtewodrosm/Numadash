/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { useCart } from "@/components/cart/CartProvider";
import { useToast } from "@/components/ui/Toast";
import {
  ArrowRight,
  ArrowUpRight,
  MinusIcon,
  PlusIcon,
  TelegramIcon,
  TrashIcon,
} from "@/components/ui/Icons";
import {
  cartTotals,
  deliveryOptionsFromCart,
  findDeliveryOption,
} from "@/lib/cart";
import { formatETB } from "@/lib/format";
import { site } from "@/lib/site";

const initialCustomer = { name: "", phone: "", telegram: "" };

export function CartView() {
  const router = useRouter();
  const toast = useToast();
  const { items, hydrated, setQuantity, removeItem, clearCart } = useCart();
  const options = useMemo(() => deliveryOptionsFromCart(items), [items]);
  const [deliveryLabel, setDeliveryLabel] = useState("");
  const [customer, setCustomer] = useState(initialCustomer);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const selected =
    findDeliveryOption(items, deliveryLabel) ?? options[0] ?? null;
  const totals = cartTotals(items, selected?.fee ?? 0);

  const updateCustomer = (key: keyof typeof customer) => (
    event: React.ChangeEvent<HTMLInputElement>,
  ) =>
    setCustomer((current) => ({ ...current, [key]: event.target.value }));

  async function submitOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }
    if (!customer.name.trim() || !customer.phone.trim() || !customer.telegram.trim()) {
      setError("Enter your name, phone number and Telegram username.");
      toast("Enter your name, phone and Telegram username.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
          customer,
          deliveryLabel: selected?.label ?? "",
          note,
        }),
      });
      const payload = (await response.json()) as {
        error?: string;
        orderNumber?: string;
      };

      if (!response.ok || !payload.orderNumber) {
        setError(payload.error ?? "Could not submit the order.");
        toast(payload.error ?? "Could not submit the order.", "error");
        return;
      }

      clearCart();
      toast("Order received. The workshop will confirm on Telegram.", "success");
      router.push(`/thank-you?order=${encodeURIComponent(payload.orderNumber)}`);
    } catch {
      setError("Network error. Please try again.");
      toast("Network error. Please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  if (!hydrated) {
    return (
      <div className="container-page py-16">
        <div className="h-1 w-full overflow-hidden bg-line">
          <span className="loading-line block h-full w-1/4 bg-acid" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <section className="container-page py-14 sm:py-20">
        <p className="micro text-muted">Your cart / 00</p>
        <h1 className="display mt-4 text-[clamp(3.4rem,10vw,9rem)] leading-[0.72]">
          Nothing
          <br />
          <span className="text-stroke">loaded yet.</span>
        </h1>
        <div className="mt-10 flex flex-col items-start justify-between gap-6 border border-dashed border-line-strong p-8 sm:flex-row sm:items-center">
          <div>
            <p className="display text-3xl">The bar is waiting.</p>
            <p className="mt-2 max-w-md text-sm text-muted">
              Pick your equipment from the rack. Add it here, send your
              details, and the workshop confirms stock and delivery on
              Telegram.
            </p>
          </div>
          <Link href="/shop" className="btn-acid shrink-0">
            Enter the shop
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container-page py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="micro flex items-center gap-2 text-muted">
            <span className="size-1.5 rounded-full bg-acid" />
            Checkout / {String(totals.count).padStart(2, "0")} items
          </p>
          <h1 className="display mt-4 text-[clamp(3.2rem,8vw,7rem)] leading-[0.72]">
            Your cart<span className="text-acid">.</span>
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            clearCart();
            toast("Cart cleared.", "info");
          }}
          className="font-mono text-[9px] tracking-[0.12em] text-muted uppercase transition-colors hover:text-danger"
        >
          Clear cart
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
        <div>
          <div className="border-t border-line">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex gap-4 border-b border-line py-4 sm:gap-5 sm:py-5"
              >
                <Link
                  href={`/shop/${item.slug}`}
                  className="block size-24 shrink-0 overflow-hidden border border-line bg-surface sm:size-28"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover grayscale contrast-110 transition-all duration-500 hover:grayscale-0"
                    />
                  ) : (
                    <span className="grid h-full w-full place-items-center font-display text-3xl text-stroke-acid">
                      HI
                    </span>
                  )}
                </Link>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/shop/${item.slug}`}
                        className="display block truncate text-xl leading-tight transition-colors hover:text-acid sm:text-2xl"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 font-mono text-[9px] tracking-[0.08em] text-muted uppercase">
                        {formatETB(item.price)} each
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="grid size-8 shrink-0 place-items-center text-muted transition-colors hover:text-danger"
                      aria-label={`Remove ${item.name}`}
                    >
                      <TrashIcon className="size-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex h-9 items-center border border-line">
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity(item.productId, item.quantity - 1)
                        }
                        className="grid h-full w-8 place-items-center text-muted transition-colors hover:text-acid"
                        aria-label={`Decrease ${item.name}`}
                      >
                        <MinusIcon className="size-3" />
                      </button>
                      <span className="w-8 text-center font-mono text-xs">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity(item.productId, item.quantity + 1)
                        }
                        disabled={item.quantity >= item.stock}
                        className="grid h-full w-8 place-items-center text-muted transition-colors hover:text-acid disabled:opacity-30"
                        aria-label={`Increase ${item.name}`}
                      >
                        <PlusIcon className="size-3" />
                      </button>
                    </div>
                    <p className="font-mono text-sm text-acid">
                      {formatETB(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-start gap-3 border border-line bg-surface p-4">
            <TelegramIcon className="mt-0.5 size-4 shrink-0 text-acid" />
            <p className="text-xs leading-5 text-muted">
              No online payment. Submit your details and the admin will
              confirm stock, delivery and payment with you directly on
              Telegram. Keep{" "}
              <a
                href={site.telegram}
                target="_blank"
                rel="noreferrer"
                className="text-acid hover:underline"
              >
                {site.telegramHandle}
              </a>{" "}
              open.
            </p>
          </div>

          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-ink-soft uppercase transition-colors hover:text-acid"
          >
            <ArrowUpRight className="size-3.5 rotate-180" />
            Keep shopping
          </Link>
        </div>

        <form onSubmit={submitOrder} className="self-start lg:sticky lg:top-24">
          <div className="border border-line bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="micro text-muted">Delivery</p>
              <span className="size-1.5 rounded-full bg-acid pulse-dot" />
            </div>

            <div className="mt-3 space-y-2">
              {options.map((option) => (
                <label
                  key={`${option.label}-${option.fee}`}
                  className={clsx(
                    "flex cursor-pointer items-start gap-3 border p-3 transition-colors",
                    selected?.label === option.label
                      ? "border-acid/50 bg-acid-soft"
                      : "border-line hover:border-line-strong",
                  )}
                >
                  <input
                    type="radio"
                    name="delivery"
                    value={option.label}
                    checked={selected?.label === option.label}
                    onChange={() => setDeliveryLabel(option.label)}
                    className="mt-0.5 size-3.5 accent-[#c8ff00]"
                  />
                  <span className="flex-1">
                    <span className="flex items-center justify-between gap-3">
                      <span className="text-xs text-ink-soft">{option.label}</span>
                      <span className="shrink-0 font-mono text-[10px] text-acid">
                        {option.fee > 0 ? formatETB(option.fee) : "Free"}
                      </span>
                    </span>
                    {option.estimate ? (
                      <span className="mt-1 block font-mono text-[8px] tracking-[0.08em] text-muted uppercase">
                        {option.estimate}
                      </span>
                    ) : null}
                  </span>
                </label>
              ))}
            </div>

            <div className="mt-6 border-t border-line pt-4">
              <p className="micro text-muted">Your details</p>
              <div className="mt-3 space-y-3">
                <div>
                  <label htmlFor="checkout-name" className="label">
                    Full name *
                  </label>
                  <input
                    id="checkout-name"
                    className="field"
                    value={customer.name}
                    onChange={updateCustomer("name")}
                    required
                    maxLength={120}
                    autoComplete="name"
                    placeholder="Your full name"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="checkout-phone" className="label">
                      Phone *
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      className="field"
                      value={customer.phone}
                      onChange={updateCustomer("phone")}
                      required
                      maxLength={40}
                      autoComplete="tel"
                      placeholder="+251 …"
                    />
                  </div>
                  <div>
                    <label htmlFor="checkout-telegram" className="label">
                      Telegram *
                    </label>
                    <input
                      id="checkout-telegram"
                      className="field"
                      value={customer.telegram}
                      onChange={updateCustomer("telegram")}
                      required
                      maxLength={80}
                      placeholder="@username"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="checkout-note" className="label">
                    Note (optional)
                  </label>
                  <textarea
                    id="checkout-note"
                    className="field min-h-20 resize-y"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    maxLength={1000}
                    placeholder="Floor size, colour, delivery landmark…"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2 border-t border-line pt-4">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Subtotal</span>
                <span className="font-mono">{formatETB(totals.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Delivery</span>
                <span className="font-mono">
                  {totals.fee > 0 ? formatETB(totals.fee) : "Free"}
                </span>
              </div>
              <div className="flex items-end justify-between border-t border-line pt-3">
                <span className="font-mono text-[9px] tracking-[0.12em] text-ink-soft uppercase">
                  Total
                </span>
                <span className="font-mono text-lg text-acid">
                  {formatETB(totals.total)}
                </span>
              </div>
            </div>

            {error ? (
              <p role="alert" className="mt-3 border border-danger/40 bg-danger/5 p-2.5 text-xs text-danger">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              className="btn-acid mt-5 w-full"
              disabled={submitting}
            >
              {submitting ? "Sending to workshop…" : "Submit order"}
              <ArrowRight className="size-4" />
            </button>
            <p className="mt-3 text-center font-mono text-[8px] leading-4 tracking-[0.08em] text-muted uppercase">
              The admin confirms every order before payment. No card details
              needed.
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
