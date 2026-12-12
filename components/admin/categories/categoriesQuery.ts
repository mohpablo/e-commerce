import { ADMIN_TABLE_PAGE_SIZE } from "@/constants/admin";
import type { AdminCategoriesQuery } from "@/types/category.type";
const dateSorts = [{ value: "newest", label: "Newest" }, { value: "oldest", label: "Oldest" }];
export const categoriesConfig: { path: string; title: string; description: string; searchLabel: string; sorts: readonly { value: string; label: string }[]; statuses: readonly { value: string; label: string }[] } = {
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
  };
type UrlParams = Record<string, string | string[] | undefined>;
const maxPage = Math.floor(2_147_483_647 / ADMIN_TABLE_PAGE_SIZE) + 1;
export function parseCategoriesQuery(params: UrlParams): AdminCategoriesQuery {
  const read = (key: string) => { const value = params[key]; return (Array.isArray(value) ? value[0] : value)?.trim() ?? ""; };
  const rawPage = read("page");
  const page = Number(rawPage);
  return {
    page: /^[1-9]\d*$/.test(rawPage) && page <= maxPage ? page : 1,
    q: read("q"),
    sort: categoriesConfig.sorts.find(item => item.value === read("sort"))?.value ?? categoriesConfig.sorts[0].value,
  };
}
export function categoriesHref(query: AdminCategoriesQuery) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  
  
  if (query.sort !== categoriesConfig.sorts[0].value) params.set("sort", query.sort);
  if (query.page > 1) params.set("page", String(query.page));
  const search = params.toString();
  return `${categoriesConfig.path}${search ? `?${search}` : ""}`;
}
