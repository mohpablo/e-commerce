import { categoryRepository } from "@/repositories/category.repository";

export async function getCategories() {
  return await categoryRepository.getCategories();
}
