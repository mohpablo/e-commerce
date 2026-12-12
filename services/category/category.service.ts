import { Prisma } from "@/lib/generated/prisma/client";
import type { ServiceResult } from "@/types/ServiceResult";
import { categorySchema } from "./category.validation";
import { getValidationErrors } from "@/helpers/validation";
import { authorizeAdmin, requireAdminPage } from "@/lib/admin";
import { ADMIN_TABLE_PAGE_SIZE } from "@/constants/admin";
import { adminTableResult } from "@/helpers/adminTable";
import type { AdminCategoriesQuery } from "@/types/category.type";
import { categoryRepository } from "@/repositories/category.repository";

export async function getCategories() {
  return await categoryRepository.getCategories();
}

export async function getAdminCategories(query: AdminCategoriesQuery) {
  await requireAdminPage();
  const { items, total } = await categoryRepository.findAdminPage({
    ...query,
    pageSize: ADMIN_TABLE_PAGE_SIZE,
  });
  return adminTableResult(items, total);
}


export async function getAdminCategoryById(id: string) {
  await requireAdminPage();
  return categoryRepository.findById(id);
}

export async function saveAdminCategory(id: unknown, input: unknown): Promise<ServiceResult> {
  const auth = await authorizeAdmin();
  if (!auth.authorized) return { success: false, errors: auth.errors };
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { success: false, errors: getValidationErrors(parsed.error) };
  if (id !== null && (typeof id !== "string" || !id)) return { success: false, errors: { _form: ["Invalid category."] } };
  const values = { ...parsed.data, description: parsed.data.description || null };
  try {
    const saved = await categoryRepository.saveUnique(typeof id === "string" ? id : null, values);
    if (!saved) return { success: false, errors: { name: ["A category with this name already exists."] } };
    return { success: true };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return { success: false, errors: { slug: ["This slug is already in use."] } };
    throw error;
  }
}

export async function deleteAdminCategory(id: unknown): Promise<ServiceResult> {
  const auth = await authorizeAdmin();
  if (!auth.authorized) return { success: false, errors: auth.errors };
  if (typeof id !== "string" || !id) return { success: false, errors: { _form: ["Invalid category."] } };
  const result = await categoryRepository.deleteIfEmpty(id);
  if (!result.count) return { success: false, errors: { _form: ["Category not found or still contains products, including archived products."] } };
  return { success: true };
}
