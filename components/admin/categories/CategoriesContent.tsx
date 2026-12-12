"use client";

import { AdminPagination, AdminResults } from "@/components/admin/AdminTable";
import { useCategories } from "@/contexts/categoriesContext";
import { categoriesHref } from "./categoriesQuery";
import type { AdminCategoriesQuery } from "@/types/category.type";

export function CategoriesContent({ children }: { children: React.ReactNode }) {
  const { isPending } = useCategories();
  return <AdminResults isPending={isPending}>{children}</AdminResults>;
}

export function CategoriesPagination({ query, total, totalPages, count }: {
  query: AdminCategoriesQuery; total: number; totalPages: number; count: number;
}) {
  const { isPending, navigate } = useCategories();
  return <AdminPagination page={query.page} total={total} totalPages={totalPages} count={count} isPending={isPending}
    previousHref={query.page > 1 ? categoriesHref({ ...query, page: query.page - 1 }) : undefined}
    nextHref={query.page < totalPages ? categoriesHref({ ...query, page: query.page + 1 }) : undefined}
    navigate={navigate} />;
}
