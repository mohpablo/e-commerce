import { requireAdminPage } from "@/lib/admin";
import { ADMIN_TABLE_PAGE_SIZE } from "@/constants/admin";
import { adminTableResult } from "@/helpers/adminTable";
import type { AdminTableQuery } from "@/types/adminTable.type";
import { categoryRepository } from "@/repositories/category.repository";

export async function getCategories() {
  return await categoryRepository.getCategories();
}

export async function getAdminCategories(query: AdminTableQuery) {
  await requireAdminPage();
  const { items, total } = await categoryRepository.findAdminPage({
    ...query,
    pageSize: ADMIN_TABLE_PAGE_SIZE,
  });
  return adminTableResult(items, total);
}
