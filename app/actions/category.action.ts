"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authorizeAdmin } from "@/lib/admin";
import type { ValidationErrors } from "@/types/ServiceResult";
import { deleteAdminCategory, saveAdminCategory } from "@/services/category/category.service";

export type CategoryState = { errors?: ValidationErrors };

export async function saveCategory(_state: CategoryState, data: FormData): Promise<CategoryState> {
  const auth = await authorizeAdmin();
  if (!auth.authorized) return { errors: auth.errors };
  try {
    const result = await saveAdminCategory(data.get("id"), { name: data.get("name"), slug: data.get("slug"), description: data.get("description") });
    if (!result.success) return { errors: result.errors };
  } catch (error) {
    console.error("Save category failed", error);
    return { errors: { _form: ["Unable to save this category. Please try again."] } };
  }
  revalidatePath("/", "layout");
  redirect("/admin/categories?saved=1");
}

export async function deleteCategory(_state: CategoryState, data: FormData): Promise<CategoryState> {
  const auth = await authorizeAdmin();
  if (!auth.authorized) return { errors: auth.errors };
  try {
    const result = await deleteAdminCategory(data.get("id"));
    if (!result.success) return { errors: result.errors };
  } catch (error) {
    console.error("Delete category failed", error);
    return { errors: { _form: ["Unable to delete this category. Check that it contains no products and try again."] } };
  }
  revalidatePath("/", "layout");
  redirect("/admin/categories?deleted=1");
}
