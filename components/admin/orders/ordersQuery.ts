import { dateSorts, parsePage, readParam, type AdminTableConfig, type UrlParams } from "@/helpers/adminTable";
import type { AdminOrdersQuery } from "@/types/order.type";
export const ordersConfig: AdminTableConfig = {
    path: "/admin/orders",
    title: "Orders",
    description: "Review orders and their delivery status.",
    searchLabel: "Search orders",
    sorts: [
      ...dateSorts,
      { value: "total-desc", label: "Total: High to low" },
      { value: "total-asc", label: "Total: Low to high" },
    ],
    statuses: [
      { value: "", label: "All statuses" },
      { value: "PENDING", label: "Pending" },
      { value: "PROCESSING", label: "Processing" },
      { value: "SHIPPED", label: "Shipped" },
      { value: "DELIVERED", label: "Delivered" },
      { value: "CANCELLED", label: "Cancelled" },
    ],
  };
export function parseOrdersQuery(params: UrlParams): AdminOrdersQuery {
  return {
    page: parsePage(readParam(params, "page")),
    q: readParam(params, "q"),
    sort: ordersConfig.sorts.find(item => item.value === readParam(params, "sort"))?.value ?? ordersConfig.sorts[0].value,
    status: ordersConfig.statuses.find(item => item.value === readParam(params, "status"))?.value ?? "",
    customerId: readParam(params, "customerId"),
    orderId: readParam(params, "orderId"),
  };
}
export function ordersHref(query: AdminOrdersQuery) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.status) params.set("status", query.status);
  if (query.customerId) params.set("customerId", query.customerId);
  if (query.orderId) params.set("orderId", query.orderId);
  if (query.sort !== ordersConfig.sorts[0].value) params.set("sort", query.sort);
  if (query.page > 1) params.set("page", String(query.page));
  const search = params.toString();
  return `${ordersConfig.path}${search ? `?${search}` : ""}`;
}
