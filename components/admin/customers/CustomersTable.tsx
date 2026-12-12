import Link from "next/link";
import { CustomersLayout, CustomersEmptyRow } from "./CustomersLayout";
import type { AdminCustomersQuery } from "@/types/user.types";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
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
                <TableCell>
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-muted-foreground">{item.email}</p>
                </TableCell>
                <TableCell>
                  <Badge variant={item.emailVerified ? "outline" : "secondary"}>
                    {item.emailVerified ? "Verified" : "Unverified"}
                  </Badge>
                </TableCell>
                <TableCell className="tabular-nums">
                  {item._count.orders}
                </TableCell>
                <TableCell>{item.spending.length ? item.spending.map((total) => <p key={total.currency}>{formatCurrency(total.amount, total.currency)}</p>) : "—"}</TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {formatDate(item.createdAt)}
                </TableCell>
                <TableCell className="text-right">
                  <Link href={`/admin/customers/${encodeURIComponent(item.id)}`} className={buttonVariants({ variant: "ghost" })} aria-label={`View customer ${item.id}`}>View</Link>
                  <Link
                    href={`/admin/orders?customerId=${encodeURIComponent(item.id)}`}
                    className={buttonVariants({ variant: "ghost" })}
                    aria-label={`View orders for ${item.name}`}
                  >
                    Orders
                  </Link>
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
