import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { AdminTableHeader } from "@/components/admin/AdminTable";
import { inventoryHref, parseInventoryQuery } from "@/components/admin/products/inventoryQuery";
import { ProductsFilters } from "@/components/admin/products/productsFilters";
import { ProductsTable } from "@/components/admin/products/productsTable";
import { getCategories } from "@/services/category/category.service";
import { getAdminProducts } from "@/services/product/product.service";

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  const params = await searchParams;
  const query = parseInventoryQuery(params);

  if (params.page !== undefined && params.page !== String(query.page)) {
    redirect(inventoryHref(query));
  }

  const [productsData, categories] = await Promise.all([
    getAdminProducts({
      ...query,
      categoryId: query.categoryId || undefined,
      stock: query.stock || undefined,
    }),
    getCategories(),
  ]);

  const { items, page, total, totalPages } = productsData;
  if (page > totalPages) {
    redirect(inventoryHref({ ...query, page: totalPages }));
  }

  return (
    <div className="space-y-6">
      <AdminTableHeader eyebrow="Inventory" title="Products" description="Manage your store products and inventory."
        actions={<Link href="/admin/products/new" className={buttonVariants()}><Plus /> Add product</Link>} />

      <ProductsFilters categories={categories} query={query} />

      <ProductsTable
        query={query}
        products={items}
        page={page}
        total={total}
        totalPages={totalPages}
        previousHref={page > 1 ? inventoryHref({ ...query, page: page - 1 }) : undefined}
        nextHref={page < totalPages ? inventoryHref({ ...query, page: page + 1 }) : undefined}
      />
    </div>
  );
}
