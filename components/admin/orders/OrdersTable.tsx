import Link from "next/link";
import { OrdersLayout, OrdersEmptyRow } from "./OrdersLayout";
import type { AdminOrdersQuery } from "@/types/order.type";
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
import { DeleteStaleOrders } from "./AdvanceOrder";

export function OrdersTable({ data }: { data: Awaited<ReturnType<typeof getAdminOrders>> & { query: AdminOrdersQuery } }) {
  return (
    <div className="space-y-6">
    <DeleteStaleOrders />
    <OrdersLayout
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
            <TableHead>Order status</TableHead>
            <TableHead>Payment status</TableHead>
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
                <TableCell>{item.payments[0]?.status ?? "No payment"}</TableCell>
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
                  <Link href={`/admin/orders/${encodeURIComponent(item.id)}`} className={buttonVariants({ variant: "ghost" })} aria-label={`View order ${item.id}`}>View</Link>
                  <Link
                    href={`/admin/payments?orderId=${encodeURIComponent(item.id)}`}
                    className={buttonVariants({ variant: "ghost" })}
                    aria-label={`View payments for order ${item.id}`}
                  >
                    Payments
                  </Link>
                  {item.canDeleteStale && <DeleteStaleOrders id={item.id} />}
                </TableCell>
              </TableRow>
            ))
          ) : (
            <OrdersEmptyRow query={data.query} colSpan={8} />
          )}
        </TableBody>
      </Table>
    </OrdersLayout>
    </div>
  );
}
