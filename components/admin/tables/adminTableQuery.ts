import { ADMIN_TABLE_PAGE_SIZE } from "@/constants/admin";
import type { AdminTableQuery } from "@/types/adminTable.type";

type Option = { value: string; label: string };
type TableConfig = {
  path: string;
  title: string;
  description: string;
  searchLabel: string;
  sorts: readonly Option[];
  statuses: readonly Option[];
};

const dateSorts = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
] as const;

export const adminTableConfigs = {
  categories: {
    path: "/admin/categories",
    title: "Categories",
    description: "Browse your product categories and active inventory.",
    searchLabel: "Search categories",
    sorts: [
      { value: "name-asc", label: "Name: A to Z" },
      { value: "name-desc", label: "Name: Z to A" },
      ...dateSorts,
    ],
    statuses: [],
  },
  orders: {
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
  },
  customers: {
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
  },
  payments: {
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
  },
} satisfies Record<string, TableConfig>;

export type AdminTableKind = keyof typeof adminTableConfigs;
type UrlParams = Record<string, string | string[] | undefined>;
const maxPage = Math.floor(2_147_483_647 / ADMIN_TABLE_PAGE_SIZE) + 1;

export function parseAdminTableQuery(
  kind: AdminTableKind,
  params: UrlParams,
): AdminTableQuery {
  const config: TableConfig = adminTableConfigs[kind];
  const read = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
  };
  const rawPage = read("page");
  const page = Number(rawPage);
  const sort =
    config.sorts.find((item) => item.value === read("sort"))?.value ??
    config.sorts[0].value;
  const status =
    config.statuses.find((item) => item.value === read("status"))?.value ?? "";
  return {
    page: /^[1-9]\d*$/.test(rawPage) && page <= maxPage ? page : 1,
    q: read("q"),
    sort,
    status,
    customerId: kind === "orders" ? read("customerId") : "",
    orderId: kind === "orders" || kind === "payments" ? read("orderId") : "",
  };
}

export function adminTableHref(kind: AdminTableKind, query: AdminTableQuery) {
  const config: TableConfig = adminTableConfigs[kind];
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.status) params.set("status", query.status);
  if (query.customerId && kind === "orders")
    params.set("customerId", query.customerId);
  if (query.orderId && (kind === "orders" || kind === "payments"))
    params.set("orderId", query.orderId);
  if (query.sort !== config.sorts[0].value) params.set("sort", query.sort);
  if (query.page > 1) params.set("page", String(query.page));
  const search = params.toString();
  return `${config.path}${search ? `?${search}` : ""}`;
}
