import { PackageSearch } from "lucide-react";
import { TableCell, TableRow } from "@/components/ui/table";
import { AdminTableControls } from "./adminTableControls";
import { AdminTableContent, AdminTablePagination } from "./adminTableContent";
import { adminTableConfigs, type AdminTableKind } from "./adminTableQuery";
import type { AdminTableQuery } from "@/types/adminTable.type";

export function AdminTable({
  kind,
  query,
  total,
  totalPages,
  count,
  children,
}: {
  kind: AdminTableKind;
  query: AdminTableQuery;
  total: number;
  totalPages: number;
  count: number;
  children: React.ReactNode;
}) {
  const config = adminTableConfigs[kind];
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
      <AdminTableControls key={kind} kind={kind} query={query} />
      <div className="space-y-4">
        <p className="text-xs text-muted-foreground md:hidden">
          Scroll the table to see all columns.
        </p>
        <AdminTableContent>{children}</AdminTableContent>
        <AdminTablePagination
          kind={kind}
          query={query}
          total={total}
          totalPages={totalPages}
          count={count}
        />
      </div>
    </div>
  );
}

export function AdminEmptyRow({
  kind,
  query,
  colSpan,
}: {
  kind: AdminTableKind;
  query: AdminTableQuery;
  colSpan: number;
}) {
  const filtered = Boolean(
    query.q || query.status || query.customerId || query.orderId,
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
              : `No ${adminTableConfigs[kind].title.toLowerCase()} yet`}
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
