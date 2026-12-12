import { dateSorts, parsePage, readParam, type AdminTableConfig, type UrlParams } from "@/helpers/adminTable";
import type { AdminCustomersQuery } from "@/types/user.type";
export const customersConfig: AdminTableConfig = {
    path: "/admin/customers",
    title: "Customers",
    description: "Browse customer accounts and order counts.",
    searchLabel: "Search customers",
    sorts: [...dateSorts, { value: "name-asc", label: "Name: A to Z" }],
    statuses: [
      { value: "", label: "All accounts" },
      { value: "verified", label: "Email verified" },
      { value: "unverified", label: "Email unverified" },
    ],
  };
export function parseCustomersQuery(params: UrlParams): AdminCustomersQuery {
  return {
    page: parsePage(readParam(params, "page")),
    q: readParam(params, "q"),
    sort: customersConfig.sorts.find(item => item.value === readParam(params, "sort"))?.value ?? customersConfig.sorts[0].value,
    status: customersConfig.statuses.find(item => item.value === readParam(params, "status"))?.value ?? "",
  };
}
export function customersHref(query: AdminCustomersQuery) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.status) params.set("status", query.status);
  if (query.sort !== customersConfig.sorts[0].value) params.set("sort", query.sort);
  if (query.page > 1) params.set("page", String(query.page));
  const search = params.toString();
  return `${customersConfig.path}${search ? `?${search}` : ""}`;
}
