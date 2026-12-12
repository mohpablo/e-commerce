import { notFound, redirect } from "next/navigation";
import { CategoryProductsFilters } from "@/components/admin/categories/productsFilters";
import { CategoryProductsTable } from "@/components/admin/categories/productsTable";
import { inventoryHref, parseInventoryQuery } from "@/components/admin/categories/categoryInventoryQuery";
import { CategoryDetails } from "@/components/admin/categories/CategoryDetails";
import { getAdminCategoryById } from "@/services/category/category.service";
import { getAdminProducts } from "@/services/product/product.service";

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const category = await getAdminCategoryById(id);
  if (!category) notFound();
  const raw = await searchParams;
  const query = parseInventoryQuery({ ...raw, categoryId: id, status: raw.status ?? "all" });
  const base = `/admin/categories/${encodeURIComponent(id)}`;
  if (raw.page !== undefined && raw.page !== String(query.page)) redirect(inventoryHref(query, base));
  const data = await getAdminProducts({ ...query, stock: query.stock || undefined });
  if (query.page > data.totalPages) redirect(inventoryHref({ ...query, page: data.totalPages }, base));
  return <div className="space-y-6">
    <CategoryDetails category={category} />
    <h2 className="text-xl font-semibold">Products in this category</h2>
    <CategoryProductsFilters categories={[]} query={query} basePath={base} fixedCategory />
    <CategoryProductsTable query={query} products={data.items} page={data.page} total={data.total} totalPages={data.totalPages} previousHref={data.page > 1 ? inventoryHref({ ...query, page: data.page - 1 }, base) : undefined} nextHref={data.page < data.totalPages ? inventoryHref({ ...query, page: data.page + 1 }, base) : undefined} />
  </div>;
}
