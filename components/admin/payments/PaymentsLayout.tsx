import { AdminEmptyRow, AdminTableHeader } from "@/components/admin/AdminTable";
import { PaymentsFilters } from "./PaymentsFilters";
import { PaymentsContent, PaymentsPagination } from "./PaymentsContent";
import { paymentsConfig } from "./paymentsQuery";
import type { AdminPaymentsQuery } from "@/types/payment.type";

export function PaymentsLayout({ query, total, totalPages, count, children, actions }: {
  query: AdminPaymentsQuery; total: number; totalPages: number; count: number;
  children: React.ReactNode; actions?: React.ReactNode;
}) {
  return <div className="space-y-6">
    <AdminTableHeader title={paymentsConfig.title} description={paymentsConfig.description} actions={actions} />
    <PaymentsFilters query={query} />
    <div className="space-y-4">
      <PaymentsContent>{children}</PaymentsContent>
      <PaymentsPagination query={query} total={total} totalPages={totalPages} count={count} />
    </div>
  </div>;
}

export function PaymentsEmptyRow({ query, colSpan }: { query: AdminPaymentsQuery; colSpan: number }) {
  const filtered = Boolean(query.q || query.status || query.orderId || query.review);
  return <AdminEmptyRow colSpan={colSpan}
    title={filtered ? "No results match your filters" : `No ${paymentsConfig.title.toLowerCase()} yet`}
    description={filtered ? "Try another search or reset the filters." : "Records will appear here when available."} />;
}
