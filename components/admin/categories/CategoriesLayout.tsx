import { AdminEmptyRow, AdminTableHeader } from "@/components/admin/AdminTable";
import { CategoriesFilters } from "./CategoriesFilters";
import { CategoriesContent, CategoriesPagination } from "./CategoriesContent";
import { categoriesConfig } from "./categoriesQuery";
import type { AdminCategoriesQuery } from "@/types/category.type";

export function CategoriesLayout({ query, total, totalPages, count, children, actions }: {
  query: AdminCategoriesQuery; total: number; totalPages: number; count: number;
  children: React.ReactNode; actions?: React.ReactNode;
}) {
  return <div className="space-y-6">
    <AdminTableHeader title={categoriesConfig.title} description={categoriesConfig.description} actions={actions} />
    <CategoriesFilters query={query} />
    <div className="space-y-4">
      <CategoriesContent>{children}</CategoriesContent>
      <CategoriesPagination query={query} total={total} totalPages={totalPages} count={count} />
    </div>
  </div>;
}

export function CategoriesEmptyRow({ query, colSpan }: { query: AdminCategoriesQuery; colSpan: number }) {
  const filtered = Boolean(query.q);
  return <AdminEmptyRow colSpan={colSpan}
    title={filtered ? "No results match your filters" : `No ${categoriesConfig.title.toLowerCase()} yet`}
    description={filtered ? "Try another search or reset the filters." : "Records will appear here when available."} />;
}
