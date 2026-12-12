import { ADMIN_TABLE_PAGE_SIZE } from "@/constants/admin";

export function adminTableResult<T>(items: T[], total: number) {
  return {
    items,
    total,
    totalPages: Math.max(1, Math.ceil(total / ADMIN_TABLE_PAGE_SIZE)),
  };
}

export type UrlParams = Record<string, string | string[] | undefined>;
type Option = { value: string; label: string };

export type AdminTableConfig = {
  path: string;
  title: string;
  description: string;
  searchLabel: string;
  sorts: readonly Option[];
  statuses: readonly Option[];
};

export const dateSorts = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
];

// Keep the repository offset within a signed 32-bit integer.
const maxPage = Math.floor(2_147_483_647 / ADMIN_TABLE_PAGE_SIZE) + 1;

export function readParam(params: UrlParams, key: string) {
  const value = params[key];
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

export function parsePage(raw: string) {
  const page = Number(raw);
  return /^[1-9]\d*$/.test(raw) && page <= maxPage ? page : 1;
}
