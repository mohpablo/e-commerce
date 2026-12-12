import { ADMIN_PRODUCTS_PER_PAGE } from "@/constants/product";
import type {
  AdminProductSort,
  AdminProductStatus,
  AdminProductStock,
} from "@/types/product.type";

export const inventoryStockOptions = [
  { value: "in-stock", label: "In stock" },
  { value: "low", label: "Low stock" },
  { value: "out", label: "Out of stock" },
] as const satisfies ReadonlyArray<{ value: AdminProductStock; label: string }>;

export const inventoryStatusOptions = [
  { value: "active", label: "Active" },
  { value: "archived", label: "Archived" },
  { value: "all", label: "All products" },
] as const satisfies ReadonlyArray<{
  value: AdminProductStatus;
  label: string;
}>;

export const inventorySortOptions = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "price-asc", label: "Price: Low to high" },
  { value: "price-desc", label: "Price: High to low" },
  { value: "stock-asc", label: "Stock: Low to high" },
  { value: "stock-desc", label: "Stock: High to low" },
] as const satisfies ReadonlyArray<{ value: AdminProductSort; label: string }>;

export type InventoryQuery = {
  page: number;
  q: string;
  categoryId: string;
  stock: AdminProductStock | "";
  status: AdminProductStatus;
  sort: AdminProductSort;
};

export const defaultInventoryQuery: Readonly<InventoryQuery> = {
  page: 1,
  q: "",
  categoryId: "",
  stock: "",
  status: "active",
  sort: "newest",
};

type UrlQuery = Record<string, string | string[] | undefined>;

// Keep the corresponding repository offset within a signed 32-bit integer.
const maxPage = Math.floor(2_147_483_647 / ADMIN_PRODUCTS_PER_PAGE) + 1;

export function parseInventoryQuery(params: UrlQuery): InventoryQuery {
  const read = (key: keyof InventoryQuery) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
  };

  const pageParam = read("page");
  const page = Number(pageParam);

  return {
    page: /^[1-9]\d*$/.test(pageParam) && page <= maxPage ? page : 1,
    q: read("q"),
    categoryId: read("categoryId"),
    stock:
      inventoryStockOptions.find(({ value }) => value === read("stock"))
        ?.value ?? "",
    status:
      inventoryStatusOptions.find(({ value }) => value === read("status"))
        ?.value ?? defaultInventoryQuery.status,
    sort:
      inventorySortOptions.find(({ value }) => value === read("sort"))?.value ??
      defaultInventoryQuery.sort,
  };
}

export function inventoryHref(query: InventoryQuery, basePath = "/admin/products"): string {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.categoryId && basePath === "/admin/products") params.set("categoryId", query.categoryId);
  if (query.stock) params.set("stock", query.stock);
  if (query.status !== defaultInventoryQuery.status || basePath !== "/admin/products")
    params.set("status", query.status);
  if (query.sort !== defaultInventoryQuery.sort) params.set("sort", query.sort);
  if (query.page > 1) params.set("page", String(query.page));

  const search = params.toString();
  return search ? `${basePath}?${search}` : basePath;
}
