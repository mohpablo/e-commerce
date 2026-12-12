"use client";

import { AdminPagination, AdminResults } from "@/components/admin/AdminTable";
import { useOrders } from "@/contexts/ordersContext";
import { ordersHref } from "./ordersQuery";
import type { AdminOrdersQuery } from "@/types/order.type";

export function OrdersContent({ children }: { children: React.ReactNode }) {
  const { isPending } = useOrders();
  return <AdminResults isPending={isPending}>{children}</AdminResults>;
}

export function OrdersPagination({ query, total, totalPages, count }: {
  query: AdminOrdersQuery; total: number; totalPages: number; count: number;
}) {
  const { isPending, navigate } = useOrders();
  return <AdminPagination page={query.page} total={total} totalPages={totalPages} count={count} isPending={isPending}
    previousHref={query.page > 1 ? ordersHref({ ...query, page: query.page - 1 }) : undefined}
    nextHref={query.page < totalPages ? ordersHref({ ...query, page: query.page + 1 }) : undefined}
    navigate={navigate} />;
}
