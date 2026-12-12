import { ADMIN_TABLE_PAGE_SIZE } from "@/constants/admin";
import type { AdminCustomersQuery } from "@/types/user.types";
const dateSorts = [{ value: "newest", label: "Newest" }, { value: "oldest", label: "Oldest" }];
export const customersConfig: { path: string; title: string; description: string; searchLabel: string; sorts: readonly { value: string; label: string }[]; statuses: readonly { value: string; label: string }[] } = {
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
type UrlParams = Record<string, string | string[] | undefined>;
const maxPage = Math.floor(2_147_483_647 / ADMIN_TABLE_PAGE_SIZE) + 1;
export function parseCustomersQuery(params: UrlParams): AdminCustomersQuery {
  const read = (key: string) => { const value = params[key]; return (Array.isArray(value) ? value[0] : value)?.trim() ?? ""; };
  const rawPage = read("page");
  const page = Number(rawPage);
  return {
    page: /^[1-9]\d*$/.test(rawPage) && page <= maxPage ? page : 1,
    q: read("q"),
    sort: customersConfig.sorts.find(item => item.value === read("sort"))?.value ?? customersConfig.sorts[0].value,
    status: customersConfig.statuses.find(item => item.value === read("status"))?.value ?? "",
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
