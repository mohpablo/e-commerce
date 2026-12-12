import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { inventoryHref, parseInventoryQuery } from "@/components/admin/products/inventoryQuery";
import { ProductsFilters } from "@/components/admin/products/productsFilters";
import { ProductsTable } from "@/components/admin/products/productsTable";
import { ProductsProvider } from "@/contexts/ProductsProvider";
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
    <ProductsProvider>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-5">
          <div>
            <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-widest text-muted-foreground mb-2">
              Inventory
            </p>
            <h1 className="text-4xl font-semibold tracking-tighter text-balance [overflow-wrap:anywhere] sm:text-5xl lg:text-6xl">
              Products
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage your store products and inventory.
            </p>
          </div>
          <Link href="/admin/products/new" className={buttonVariants()}>
            <Plus /> Add product
          </Link>
        </div>

        <ProductsFilters categories={categories} query={query} />

        <ProductsTable
          products={items}
          page={page}
          total={total}
          totalPages={totalPages}
          previousHref={page > 1 ? inventoryHref({ ...query, page: page - 1 }) : undefined}
          nextHref={page < totalPages ? inventoryHref({ ...query, page: page + 1 }) : undefined}
        />
      </div>
    </ProductsProvider>
  );
}
