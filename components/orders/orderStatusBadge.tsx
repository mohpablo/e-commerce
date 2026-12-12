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
        status === "PENDING" && "border-highlight/20 bg-highlight/10 text-foreground",
        status === "PROCESSING" && "border-primary/20 bg-primary/10 text-foreground",
        status === "SHIPPED" && "border-chart-3/20 bg-chart-3/10 text-foreground",
        status === "DELIVERED" && "border-success/20 bg-success/10 text-success",
        status === "CANCELLED" && "border-destructive/20 bg-destructive/10 text-destructive",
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
        status === "PENDING" && "bg-highlight",
        status === "PROCESSING" && "bg-primary",
        status === "SHIPPED" && "bg-chart-3",
        status === "DELIVERED" && "bg-success",
        status === "CANCELLED" && "bg-destructive",
      )}
    />
  );
}
