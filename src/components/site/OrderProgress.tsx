"use client";

import { useEffect, useMemo, useState } from "react";
import type { OrderStatus } from "@/types/catalog";

const STEPS = [
  { status: "pending" as const, label: "Received", message: "Order submitted" },
  {
    status: "confirmed" as const,
    label: "Accepted",
    message: "Admin accepted your order",
  },
  {
    status: "packaged" as const,
    label: "Packaged",
    message: "Equipment is being prepared",
  },
  {
    status: "sent" as const,
    label: "Sent",
    message: "Order sent for delivery",
  },
];

function stepIndex(status: OrderStatus): number {
  if (status === "pending") return 0;
  if (status === "confirmed") return 1;
  if (status === "packaged") return 2;
  return 3;
}

export function OrderProgress({
  orderNumber,
  initialStatus,
  initialUpdatedAt,
}: {
  orderNumber: string;
  initialStatus: OrderStatus;
  initialUpdatedAt: string;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [updatedAt, setUpdatedAt] = useState(initialUpdatedAt);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch(
          `/api/orders/lookup?number=${encodeURIComponent(orderNumber)}`,
          { cache: "no-store" },
        );
        if (!response.ok) return;
        const payload = (await response.json()) as {
          order?: { status: OrderStatus; updatedAt: string };
        };
        if (active && payload.order) {
          setStatus(payload.order.status);
          setUpdatedAt(payload.order.updatedAt);
        }
      } catch {
        console.error("Could not refresh order progress");
      }
    };

    const timer = window.setInterval(refresh, 30_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [orderNumber]);

  const currentIndex = useMemo(() => stepIndex(status), [status]);
  const cancelled = status === "cancelled";

  return (
    <div className="w-full">
      <div className="flex items-center">
        {STEPS.map((step, index) => {
          const complete = !cancelled && index <= currentIndex;
          const active = !cancelled && index === currentIndex;
          return (
            <div key={step.status} className="flex min-w-0 flex-1 items-center">
              <div className="flex min-w-0 flex-col items-center gap-1.5">
                <span
                  className={`grid size-7 place-items-center rounded-full border font-mono text-[9px] ${
                    complete
                      ? "border-acid bg-acid text-acid-ink"
                      : "border-line text-muted"
                  } ${active ? "ring-4 ring-acid/10" : ""}`}
                >
                  {index + 1}
                </span>
                <span
                  className={`font-mono text-[8px] tracking-[0.08em] uppercase ${
                    active ? "text-acid" : "text-muted"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {index < STEPS.length - 1 ? (
                <span
                  className={`mx-1 h-px flex-1 ${
                    !cancelled && index < currentIndex ? "bg-acid" : "bg-line"
                  }`}
                />
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="mt-4 border-l-2 border-acid/50 pl-3">
        <p className={`text-xs ${cancelled ? "text-danger" : "text-ink-soft"}`}>
          {cancelled
            ? "This order was cancelled. Contact the workshop if you need help."
            : STEPS[currentIndex].message}
        </p>
        <p className="mt-1 font-mono text-[8px] tracking-[0.08em] text-muted uppercase">
          Updated {new Date(updatedAt).toLocaleString()}
        </p>
      </div>
    </div>
  );
}
