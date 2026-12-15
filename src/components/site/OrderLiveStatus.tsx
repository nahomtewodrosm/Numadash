"use client";

import { useEffect, useState } from "react";
import type { OrderStatus } from "@/types/catalog";

interface StatusCopy {
  label: string;
  tone: string;
  note: string;
}

export function OrderLiveStatus({
  orderNumber,
  initialStatus,
  initialUpdatedAt,
  statusCopy,
}: {
  orderNumber: string;
  initialStatus: OrderStatus;
  initialUpdatedAt: string;
  statusCopy: Record<OrderStatus, StatusCopy>;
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
        console.error("Could not refresh order status");
      }
    };

    const timer = window.setInterval(refresh, 30_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [orderNumber]);

  const copy = statusCopy[status];

  return (
    <span
      title={`Last checked ${new Date(updatedAt).toLocaleTimeString()}`}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[8px] tracking-[0.12em] uppercase ${copy.tone}`}
    >
      <span className="size-1 rounded-full bg-current" />
      {copy.label}
    </span>
  );
}
