import { PackageSearch } from "lucide-react";
import { TableCell, TableRow } from "@/components/ui/table";
import { PaymentsFilters } from "./PaymentsFilters";
import { PaymentsContent, PaymentsPagination } from "./PaymentsContent";
import { paymentsConfig } from "./paymentsQuery";
import type { AdminPaymentsQuery } from "@/types/payment.type";

export function PaymentsLayout({
  query,
  total,
  totalPages,
  count,
  children,
}: {
  query: AdminPaymentsQuery;
  total: number;
  totalPages: number;
  count: number;
  children: React.ReactNode;
}) {
  const config = paymentsConfig;
  return (
    <div className="space-y-6">
      <header className="border-b pb-5">
        <p className="mb-2 font-mono text-[0.6875rem] font-medium uppercase tracking-widest text-muted-foreground">
          Store operations
        </p>
        <h1 className="text-4xl font-semibold tracking-tighter sm:text-5xl lg:text-6xl">
          {config.title}
        </h1>
        <p className="text-sm text-muted-foreground">{config.description}</p>
      </header>
      <PaymentsFilters query={query} />
      <div className="space-y-4">
        <p className="text-xs text-muted-foreground md:hidden">
          Scroll the table to see all columns.
        </p>
        <PaymentsContent>{children}</PaymentsContent>
        <PaymentsPagination
          query={query}
          total={total}
          totalPages={totalPages}
          count={count}
        />
      </div>
    </div>
  );
}

export function PaymentsEmptyRow({
  query,
  colSpan,
}: {
  query: AdminPaymentsQuery;
  colSpan: number;
}) {
  const filtered = Boolean(
    query.q || query.status || query.orderId,
  );
  return (
    <TableRow>
      <TableCell
        colSpan={colSpan}
        className="h-32 text-center text-muted-foreground"
      >
        <div className="flex flex-col items-center gap-2">
          <PackageSearch className="size-8 opacity-40" aria-hidden="true" />
          <p className="font-medium text-foreground">
            {filtered
              ? "No results match your filters"
              : `No ${paymentsConfig.title.toLowerCase()} yet`}
          </p>
          <p className="whitespace-normal text-sm">
            {filtered
              ? "Try another search or reset the filters."
              : "Records will appear here when available."}
          </p>
        </div>
      </TableCell>
    </TableRow>
  );
}
