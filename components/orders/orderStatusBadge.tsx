import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/lib/generated/prisma/enums";
import { cn } from "@/lib/utils";

const statusLabels: Record<OrderStatus, string> = {
  PENDING: "Pending",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge
      variant={status === "CANCELLED" ? "destructive" : "outline"}
      className={cn(
        "shrink-0 border px-2.5 py-0.5 text-xs font-medium",
        status === "PENDING" &&
          "border-amber-500/20 bg-amber-500/10 text-amber-700",
        status === "PROCESSING" &&
          "border-blue-500/20 bg-blue-500/10 text-blue-700",
        status === "SHIPPED" &&
          "border-indigo-500/20 bg-indigo-500/10 text-indigo-700",
        status === "DELIVERED" &&
          "border-emerald-500/20 bg-emerald-500/10 text-emerald-700",
        status === "CANCELLED" &&
          "border-red-500/20 bg-red-500/10 text-red-700",
      )}
    >
      {statusLabels[status]}
    </Badge>
  );
}

export function OrderStatusAccent({ status }: { status: OrderStatus }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "h-8 w-1 rounded-full",
        status === "PENDING" && "bg-amber-400",
        status === "PROCESSING" && "bg-blue-400",
        status === "SHIPPED" && "bg-indigo-400",
        status === "DELIVERED" && "bg-emerald-500",
        status === "CANCELLED" && "bg-red-400",
      )}
    />
  );
}
