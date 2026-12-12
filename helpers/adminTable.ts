import { ADMIN_TABLE_PAGE_SIZE } from "@/constants/admin";

export function adminTableResult<T>(items: T[], total: number) {
  return {
    items,
    total,
    totalPages: Math.max(1, Math.ceil(total / ADMIN_TABLE_PAGE_SIZE)),
  };
}
