import Link from "next/link";
import {
  AdminTable,
  AdminEmptyRow,
} from "@/components/admin/tables/adminTable";
import { loadAdminTable } from "@/components/admin/tables/adminTableData";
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
import { formatDate } from "@/lib/format";
import { getAdminCustomers } from "@/services/user/user.service";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const data = await loadAdminTable(
    "customers",
    searchParams,
    getAdminCustomers,
  );
  return (
    <AdminTable
      kind="customers"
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
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {formatDate(item.createdAt)}
                </TableCell>
                <TableCell className="text-right">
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
            <AdminEmptyRow kind="customers" query={data.query} colSpan={5} />
          )}
        </TableBody>
      </Table>
    </AdminTable>
  );
}
