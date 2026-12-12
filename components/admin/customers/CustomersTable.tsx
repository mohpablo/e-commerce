import { AdminRowActions } from "@/components/admin/AdminTable";
import { CustomersLayout, CustomersEmptyRow } from "./CustomersLayout";
import type { AdminCustomersQuery } from "@/types/user.type";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/format";
import { getAdminCustomers } from "@/services/user/user.service";

export function CustomersTable({ data }: { data: Awaited<ReturnType<typeof getAdminCustomers>> & { query: AdminCustomersQuery } }) {
  return (
    <CustomersLayout
      query={data.query}
      total={data.total}
      totalPages={data.totalPages}
      count={data.items.length}
    >
      <Table aria-label="Customers">
        <TableHeader>
          <TableRow>
            <TableHead className="min-w-48">Customer</TableHead>
            <TableHead>Email status</TableHead>
            <TableHead>Orders</TableHead>
            <TableHead>Total spending (successful payments)</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.items.length ? (
            data.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell data-label="Customer">
                  <div><p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-muted-foreground">{item.email}</p></div>
                </TableCell>
                <TableCell data-label="Email status">
                  <Badge variant={item.emailVerified ? "outline" : "secondary"}>
                    {item.emailVerified ? "Verified" : "Unverified"}
                  </Badge>
                </TableCell>
                <TableCell data-label="Orders" className="tabular-nums">
                  {item._count.orders}
                </TableCell>
                <TableCell data-label="Total spending"><div>{item.spending.length ? item.spending.map((total) => <p key={total.currency}>{formatCurrency(total.amount, total.currency)}</p>) : "—"}</div></TableCell>
                <TableCell data-label="Joined" className="whitespace-nowrap text-muted-foreground">
                  {formatDate(item.createdAt)}
                </TableCell>
                <TableCell data-label="Actions" className="text-right">
                  <AdminRowActions label={item.name} links={[
                    { label: "View customer", href: `/admin/customers/${encodeURIComponent(item.id)}` },
                    { label: "View orders", href: `/admin/orders?customerId=${encodeURIComponent(item.id)}` },
                  ]} />
                </TableCell>
              </TableRow>
            ))
          ) : (
            <CustomersEmptyRow query={data.query} colSpan={6} />
          )}
        </TableBody>
      </Table>
    </CustomersLayout>
  );
}
