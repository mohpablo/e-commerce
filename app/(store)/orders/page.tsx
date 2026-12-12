import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/session";
import { getUserOrders } from "@/services/order/order.service";
import { EmptyOrdersState } from "@/components/orders/emptyOrdersState";
import { OrderCard } from "@/components/orders/orderCard";

export default async function OrdersPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?callbackUrl=${encodeURIComponent("/orders")}`);
  }

  const orders = await getUserOrders(user.id);

  if (orders.length === 0) {
    return <EmptyOrdersState />;
  }

  return (
    <div className="mx-auto w-[92%] py-10 md:py-16 max-w-3xl">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-semibold tracking-tighter text-balance [overflow-wrap:anywhere] sm:text-5xl lg:text-6xl">
            Orders
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your purchase history and delivery status.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground tabular-nums">
          {orders.length} {orders.length === 1 ? "order" : "orders"}
        </span>
      </div>

      <ul className="space-y-4">
        {orders.map((order) => (
          <li key={order.id}>
            <OrderCard order={order} />
          </li>
        ))}
      </ul>
    </div>
  );
}
