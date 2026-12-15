import clsx from "clsx";
import type { OrderStatus } from "@/types/catalog";

const labels: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  packaged: "Packaged",
  sent: "Sent",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function StatusPill({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[8px] tracking-[0.12em] uppercase",
        `status-${status}`,
        className,
      )}
    >
      <span className="size-1 rounded-full bg-current" />
      {labels[status]}
    </span>
  );
}

export function MessageStatusPill({ status }: { status: "new" | "replied" }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[8px] tracking-[0.12em] uppercase",
        status === "new" ? "status-pending" : "status-delivered",
      )}
    >
      <span className="size-1 rounded-full bg-current" />
      {status === "new" ? "New" : "Replied"}
    </span>
  );
}
