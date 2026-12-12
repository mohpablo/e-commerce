import { dateSorts, parsePage, readParam, type AdminTableConfig, type UrlParams } from "@/helpers/adminTable";
import type { AdminCategoriesQuery } from "@/types/category.type";
export const categoriesConfig: AdminTableConfig = {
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
export function parseCategoriesQuery(params: UrlParams): AdminCategoriesQuery {
  return {
    page: parsePage(readParam(params, "page")),
    q: readParam(params, "q"),
    sort: categoriesConfig.sorts.find(item => item.value === readParam(params, "sort"))?.value ?? categoriesConfig.sorts[0].value,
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
