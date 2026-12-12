import { dateSorts, parsePage, readParam, type AdminTableConfig, type UrlParams } from "@/helpers/adminTable";
import type { AdminPaymentsQuery } from "@/types/payment.type";
export const paymentsConfig: AdminTableConfig = {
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
export function parsePaymentsQuery(params: UrlParams): AdminPaymentsQuery {
  return {
    page: parsePage(readParam(params, "page")),
    q: readParam(params, "q"),
    sort: paymentsConfig.sorts.find(item => item.value === readParam(params, "sort"))?.value ?? paymentsConfig.sorts[0].value,
    status: paymentsConfig.statuses.find(item => item.value === readParam(params, "status"))?.value ?? "",
    orderId: readParam(params, "orderId"),
    review: readParam(params, "review") === "1",
  };
}
export function paymentsHref(query: AdminPaymentsQuery) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.status) params.set("status", query.status);
  if (query.orderId) params.set("orderId", query.orderId);
  if (query.review) params.set("review", "1");
  if (query.sort !== paymentsConfig.sorts[0].value) params.set("sort", query.sort);
  if (query.page > 1) params.set("page", String(query.page));
  const search = params.toString();
  return `${paymentsConfig.path}${search ? `?${search}` : ""}`;
}
