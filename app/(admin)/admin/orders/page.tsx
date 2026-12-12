import { redirect } from "next/navigation";
import { OrdersTable } from "@/components/admin/orders/OrdersTable";
import { parseOrdersQuery, ordersHref } from "@/components/admin/orders/ordersQuery";
import { getAdminOrders } from "@/services/order/order.service";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const query = parseOrdersQuery(params);
  if (params.page !== undefined && params.page !== String(query.page)) redirect(ordersHref(query));
  const data = await getAdminOrders(query);
  if (query.page > data.totalPages) redirect(ordersHref({ ...query, page: data.totalPages }));
  return <OrdersTable data={{ ...data, query }} />;
}
