import { notFound } from "next/navigation";
import { CategoryForm } from "@/components/admin/categories/CategoryForm";
import { getAdminCategoryById } from "@/services/category/category.service";
export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const category = await getAdminCategoryById(id);
  if (!category) notFound();
  return <div className="space-y-6"><h1 className="text-4xl font-semibold tracking-tighter">Edit category</h1><CategoryForm category={category} /></div>;
}
