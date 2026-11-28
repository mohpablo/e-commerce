import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { getUserOrders } from "@/services/order/order.service";
import { formatPrice } from "@/lib/format";
import { OrderStatusAccent, OrderStatusBadge} from "./orderStatusBadge";


type UserOrder = Awaited<ReturnType<typeof getUserOrders>>[number];

const orderDateFormatter = new Intl.DateTimeFormat("en-EG", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function OrderCard({ order }: { order: UserOrder }) {
  const destination = order.shippingCity?.trim() || "Address not set";
  const shippingCost = order.shippingCost.toNumber();

  return (
    <Card className="overflow-hidden border shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between gap-4 border-b bg-muted/40 px-5 py-3">
        <div className="flex items-center gap-3">
          <OrderStatusAccent status={order.status} />
          <div>
            <CardTitle className="font-mono text-sm font-semibold tracking-wide">
              #{order.id.slice(-8).toUpperCase()}
            </CardTitle>
            <CardDescription className="mt-0.5 text-xs">
              {orderDateFormatter.format(order.createdAt)} ·{" "}
              {order.items.length} {order.items.length === 1 ? "item" : "items"}
            </CardDescription>
          </div>
        </div>

        <OrderStatusBadge status={order.status} />
      </CardHeader>

      <CardContent className="px-5 py-4">
        {order.items.length > 0 ? (
          <ul className="divide-y overflow-hidden rounded-lg border">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-4 bg-background px-4 py-3 text-sm odd:bg-muted/20"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {item.productName || "Item"}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                    {item.quantity} × {formatPrice(item.unitPrice.toNumber())}
                  </p>
                </div>
                <span className="shrink-0 font-semibold tabular-nums">
                  {formatPrice(item.subtotal.toNumber())}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-lg border border-dashed px-4 py-3 text-xs text-muted-foreground">
            No line items recorded for this order.
          </p>
        )}

        <dl className="mt-4 ml-auto w-full max-w-xs space-y-1.5 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <dt>Subtotal</dt>
            <dd className="text-foreground tabular-nums">
              {formatPrice(order.subtotal.toNumber())}
            </dd>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <dt>Shipping</dt>
            <dd className="tabular-nums">
              {shippingCost === 0 ? (
                <span className="font-medium text-emerald-600">Free</span>
              ) : (
                <span className="text-foreground">
                  {formatPrice(shippingCost)}
                </span>
              )}
            </dd>
          </div>
          <div className="flex justify-between border-t pt-2 font-semibold">
            <dt>Total</dt>
            <dd className="tabular-nums">
              {formatPrice(order.total.toNumber())}
            </dd>
          </div>
        </dl>
      </CardContent>

      <CardFooter className="border-t bg-muted/20 px-5 py-2.5 text-xs text-muted-foreground">
        Shipping to:{" "}
        <span className="ml-1 font-medium text-foreground">{destination}</span>
      </CardFooter>
    </Card>
  );
}
