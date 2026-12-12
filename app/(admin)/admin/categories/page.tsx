import { redirect } from "next/navigation";
import { CategoriesTable } from "@/components/admin/categories/CategoriesTable";
import { parseCategoriesQuery, categoriesHref } from "@/components/admin/categories/categoriesQuery";
import { getAdminCategories } from "@/services/category/category.service";

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const query = parseCategoriesQuery(params);
  if (params.page !== undefined && params.page !== String(query.page)) redirect(categoriesHref(query));
  const data = await getAdminCategories(query);
  if (query.page > data.totalPages) redirect(categoriesHref({ ...query, page: data.totalPages }));
  const feedback = params.saved === "1" ? "Category saved successfully." : params.deleted === "1" ? "Category deleted successfully." : null;
  return <div className="space-y-4">{feedback && <p role="status" className="rounded-lg border border-success/30 bg-success/5 px-4 py-3 text-sm text-success">{feedback}</p>}<CategoriesTable data={{ ...data, query }} /></div>;
}
