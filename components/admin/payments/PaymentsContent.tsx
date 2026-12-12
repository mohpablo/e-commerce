"use client";

import { AdminPagination, AdminResults } from "@/components/admin/AdminTable";
import { usePayments } from "@/contexts/paymentsContext";
import { paymentsHref } from "./paymentsQuery";
import type { AdminPaymentsQuery } from "@/types/payment.type";

export function PaymentsContent({ children }: { children: React.ReactNode }) {
  const { isPending } = usePayments();
  return <AdminResults isPending={isPending}>{children}</AdminResults>;
}

export function PaymentsPagination({ query, total, totalPages, count }: {
  query: AdminPaymentsQuery; total: number; totalPages: number; count: number;
}) {
  const { isPending, navigate } = usePayments();
  return <AdminPagination page={query.page} total={total} totalPages={totalPages} count={count} isPending={isPending}
    previousHref={query.page > 1 ? paymentsHref({ ...query, page: query.page - 1 }) : undefined}
    nextHref={query.page < totalPages ? paymentsHref({ ...query, page: query.page + 1 }) : undefined}
    navigate={navigate} />;
}
