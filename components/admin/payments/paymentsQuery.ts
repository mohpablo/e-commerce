import { ADMIN_TABLE_PAGE_SIZE } from "@/constants/admin";
import type { AdminPaymentsQuery } from "@/types/payment.type";
const dateSorts = [{ value: "newest", label: "Newest" }, { value: "oldest", label: "Oldest" }];
export const paymentsConfig: { path: string; title: string; description: string; searchLabel: string; sorts: readonly { value: string; label: string }[]; statuses: readonly { value: string; label: string }[] } = {
    path: "/admin/payments",
    title: "Payments",
    description: "Review payment transactions and their status.",
    searchLabel: "Search payments",
    sorts: [...dateSorts],
    statuses: [
      { value: "", label: "All statuses" },
      { value: "PENDING", label: "Pending" },
      { value: "SUCCESS", label: "Successful" },
      { value: "FAILED", label: "Failed" },
      { value: "REFUNDED", label: "Refunded" },
    ],
  };
type UrlParams = Record<string, string | string[] | undefined>;
const maxPage = Math.floor(2_147_483_647 / ADMIN_TABLE_PAGE_SIZE) + 1;
export function parsePaymentsQuery(params: UrlParams): AdminPaymentsQuery {
  const read = (key: string) => { const value = params[key]; return (Array.isArray(value) ? value[0] : value)?.trim() ?? ""; };
  const rawPage = read("page");
  const page = Number(rawPage);
  return {
    page: /^[1-9]\d*$/.test(rawPage) && page <= maxPage ? page : 1,
    q: read("q"),
    sort: paymentsConfig.sorts.find(item => item.value === read("sort"))?.value ?? paymentsConfig.sorts[0].value,
    status: paymentsConfig.statuses.find(item => item.value === read("status"))?.value ?? "",
    orderId: read("orderId"),
  };
}
export function paymentsHref(query: AdminPaymentsQuery) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.status) params.set("status", query.status);
  
  if (query.orderId) params.set("orderId", query.orderId);
  if (query.sort !== paymentsConfig.sorts[0].value) params.set("sort", query.sort);
  if (query.page > 1) params.set("page", String(query.page));
  const search = params.toString();
  return `${paymentsConfig.path}${search ? `?${search}` : ""}`;
}
