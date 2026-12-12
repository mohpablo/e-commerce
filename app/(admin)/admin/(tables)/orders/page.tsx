import Link from "next/link";
import {
  AdminTable,
  AdminEmptyRow,
} from "@/components/admin/tables/adminTable";
import { loadAdminTable } from "@/components/admin/tables/adminTableData";
import { OrderStatusBadge } from "@/components/orders/orderStatusBadge";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatPrice } from "@/lib/format";
import { getAdminOrders } from "@/services/order/order.service";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const data = await loadAdminTable("orders", searchParams, getAdminOrders);
  return (
    <AdminTable
      kind="orders"
      query={data.query}
      total={data.total}
      totalPages={data.totalPages}
      count={data.items.length}
    >
      <Table aria-label="Orders">
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead className="min-w-48">Customer</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Items</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Placed</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.items.length ? (
            data.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-mono" title={item.id}>
                  #{item.id.slice(-8)}
                </TableCell>
                <TableCell>
                  <p className="font-medium">{item.shippingName}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.shippingEmail}
                  </p>
                </TableCell>
                <TableCell>
                  <OrderStatusBadge status={item.status} />
                </TableCell>
                <TableCell className="tabular-nums">
                  {item._count.items}
                </TableCell>
                <TableCell className="font-medium tabular-nums">
                  {formatPrice(item.total)}
                </TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {formatDate(item.createdAt)}
                </TableCell>
                <TableCell className="text-right">
                  <Link
                    href={`/admin/payments?orderId=${encodeURIComponent(item.id)}`}
                    className={buttonVariants({ variant: "ghost" })}
                    aria-label={`View payments for order ${item.id}`}
                  >
                    Payments
                  </Link>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <AdminEmptyRow kind="orders" query={data.query} colSpan={7} />
          )}
        </TableBody>
      </Table>
    </AdminTable>
  );
}
