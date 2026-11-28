import { redirect } from "next/navigation";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { getUserOrders } from "@/services/order/order.service";
import { EmptyOrdersState } from "@/components/orders/emptyOrdersState";
import { OrderCard } from "@/components/orders/orderCard";

export default async function OrdersPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent("/orders")}`);
  }

  const orders = await getUserOrders(session.user.id);

  if (orders.length === 0) {
    return <EmptyOrdersState />;
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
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
    </main>
  );
}
