"use client";

import { AdminPagination, AdminResults } from "@/components/admin/AdminTable";
import { useCustomers } from "@/contexts/customersContext";
import { customersHref } from "./customersQuery";
import type { AdminCustomersQuery } from "@/types/user.type";

export function CustomersContent({ children }: { children: React.ReactNode }) {
  const { isPending } = useCustomers();
  return <AdminResults isPending={isPending}>{children}</AdminResults>;
}

export function CustomersPagination({ query, total, totalPages, count }: {
  query: AdminCustomersQuery; total: number; totalPages: number; count: number;
}) {
  const { isPending, navigate } = useCustomers();
  return <AdminPagination page={query.page} total={total} totalPages={totalPages} count={count} isPending={isPending}
    previousHref={query.page > 1 ? customersHref({ ...query, page: query.page - 1 }) : undefined}
    nextHref={query.page < totalPages ? customersHref({ ...query, page: query.page + 1 }) : undefined}
    navigate={navigate} />;
}
