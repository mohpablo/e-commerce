
import { ProductsFilters } from "@/components/admin/products/productsFilters";
import { ProductsTable } from "@/components/admin/products/productsTable";
import { getCategories } from "@/services/category/category.service";
import { getAdminProducts } from "@/services/product/product.service";
import {
  AdminProductSort,
  AdminProductStatus,
  AdminProductStock,
} from "@/types/product.type";



type Props = {
  searchParams: Promise<{
    page?: string;
    q?: string;
    categoryId?: string;
    stock?: string;
    status?: string;
    sort?: string;
  }>;
};

export default async function AdminProductsPage({ searchParams }: Props) {
  const params = await searchParams;

  const page = Math.max(1, Number(params.page) || 1);

  const statuses: AdminProductStatus[] = ["active", "archived", "all"];

  const stocks: AdminProductStock[] = ["in-stock", "low", "out"];

  const sorts: AdminProductSort[] = [
    "newest",
    "oldest",
    "price-asc",
    "price-desc",
    "stock-asc",
    "stock-desc",
  ];

  const status = statuses.includes(params.status as AdminProductStatus)
    ? (params.status as AdminProductStatus)
    : "active";

  const stock = stocks.includes(params.stock as AdminProductStock)
    ? (params.stock as AdminProductStock)
    : undefined;

  const sort = sorts.includes(params.sort as AdminProductSort)
    ? (params.sort as AdminProductSort)
    : "newest";

  const [productsData, categories] = await Promise.all([
    getAdminProducts({
      page,
      q: params.q,
      categoryId: params.categoryId,
      stock,
      status,
      sort,
    }),
    getCategories(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
          <p className="text-sm text-muted-foreground">
            Manage your store products and inventory.
          </p>
        </div>
      </div>

      <ProductsFilters
        categories={categories}
        searchParams={{
          q: params.q ?? "",
          categoryId: params.categoryId ?? "",
          stock: stock ?? "",
          status,
          sort,
        }}
      />

      <ProductsTable
        products={productsData.items}
        page={productsData.page}
        total={productsData.total}
        totalPages={productsData.totalPages}
        searchParams={{
          q: params.q,
          categoryId: params.categoryId,
          stock,
          status,
          sort,
        }}
      />
    </div>
  );
}
