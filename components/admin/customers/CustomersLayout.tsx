import { AdminEmptyRow, AdminTableHeader } from "@/components/admin/AdminTable";
import { CustomersFilters } from "./CustomersFilters";
import { CustomersContent, CustomersPagination } from "./CustomersContent";
import { customersConfig } from "./customersQuery";
import type { AdminCustomersQuery } from "@/types/user.type";

export function CustomersLayout({ query, total, totalPages, count, children, actions }: {
  query: AdminCustomersQuery; total: number; totalPages: number; count: number;
  children: React.ReactNode; actions?: React.ReactNode;
}) {
  return <div className="space-y-6">
    <AdminTableHeader title={customersConfig.title} description={customersConfig.description} actions={actions} />
    <CustomersFilters query={query} />
    <div className="space-y-4">
      <CustomersContent>{children}</CustomersContent>
      <CustomersPagination query={query} total={total} totalPages={totalPages} count={count} />
    </div>
  </div>;
}

export function CustomersEmptyRow({ query, colSpan }: { query: AdminCustomersQuery; colSpan: number }) {
  const filtered = Boolean(query.q || query.status);
  return <AdminEmptyRow colSpan={colSpan}
    title={filtered ? "No results match your filters" : `No ${customersConfig.title.toLowerCase()} yet`}
    description={filtered ? "Try another search or reset the filters." : "Records will appear here when available."} />;
}
