import { ADMIN_TABLE_PAGE_SIZE } from "@/constants/admin";
import type { AdminOrdersQuery } from "@/types/order.type";
const dateSorts = [{ value: "newest", label: "Newest" }, { value: "oldest", label: "Oldest" }];
export const ordersConfig: { path: string; title: string; description: string; searchLabel: string; sorts: readonly { value: string; label: string }[]; statuses: readonly { value: string; label: string }[] } = {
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
type UrlParams = Record<string, string | string[] | undefined>;
const maxPage = Math.floor(2_147_483_647 / ADMIN_TABLE_PAGE_SIZE) + 1;
export function parseOrdersQuery(params: UrlParams): AdminOrdersQuery {
  const read = (key: string) => { const value = params[key]; return (Array.isArray(value) ? value[0] : value)?.trim() ?? ""; };
  const rawPage = read("page");
  const page = Number(rawPage);
  return {
    page: /^[1-9]\d*$/.test(rawPage) && page <= maxPage ? page : 1,
    q: read("q"),
    sort: ordersConfig.sorts.find(item => item.value === read("sort"))?.value ?? ordersConfig.sorts[0].value,
    status: ordersConfig.statuses.find(item => item.value === read("status"))?.value ?? "",
    customerId: read("customerId"),
    orderId: read("orderId"),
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
