import { AdminEmptyRow, AdminTableHeader } from "@/components/admin/AdminTable";
import { OrdersFilters } from "./OrdersFilters";
import { OrdersContent, OrdersPagination } from "./OrdersContent";
import { ordersConfig } from "./ordersQuery";
import type { AdminOrdersQuery } from "@/types/order.type";

export function OrdersLayout({ query, total, totalPages, count, children, actions }: {
  query: AdminOrdersQuery; total: number; totalPages: number; count: number;
  children: React.ReactNode; actions?: React.ReactNode;
}) {
  return <div className="space-y-6">
    <AdminTableHeader title={ordersConfig.title} description={ordersConfig.description} actions={actions} />
    <OrdersFilters query={query} />
    <div className="space-y-4">
      <OrdersContent>{children}</OrdersContent>
      <OrdersPagination query={query} total={total} totalPages={totalPages} count={count} />
    </div>
  </div>;
}

export function OrdersEmptyRow({ query, colSpan }: { query: AdminOrdersQuery; colSpan: number }) {
  const filtered = Boolean(query.q || query.status || query.customerId || query.orderId);
  return <AdminEmptyRow colSpan={colSpan}
    title={filtered ? "No results match your filters" : `No ${ordersConfig.title.toLowerCase()} yet`}
    description={filtered ? "Try another search or reset the filters." : "Records will appear here when available."} />;
}
