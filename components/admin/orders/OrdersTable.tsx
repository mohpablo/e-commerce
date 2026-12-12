import { PaymentReview } from "@/components/admin/payments/PaymentReview";
import { AdminRowActions, PaymentStatusBadge } from "@/components/admin/AdminTable";
import { OrdersLayout, OrdersEmptyRow } from "./OrdersLayout";
import type { AdminOrdersQuery } from "@/types/order.type";
import { OrderStatusBadge } from "@/components/orders/orderStatusBadge";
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
import { CancelStaleOrders } from "./AdvanceOrder";

export function OrdersTable({ data }: { data: Awaited<ReturnType<typeof getAdminOrders>> & { query: AdminOrdersQuery } }) {
  return (
    <OrdersLayout
      query={data.query}
      total={data.total}
      totalPages={data.totalPages}
      count={data.items.length}
      actions={<CancelStaleOrders />}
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
                <TableCell data-label="Order" className="font-mono" title={item.id}>
                  #{item.id.slice(-8)}
                </TableCell>
                <TableCell data-label="Customer">
                  <div><p className="font-medium">{item.shippingName}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.shippingEmail}
                  </p></div>
                </TableCell>
                <TableCell data-label="Order status">
                  <OrderStatusBadge status={item.status} />
                </TableCell>
                <TableCell data-label="Payment status"><PaymentStatusBadge status={item.payments[0]?.status} />{item.payments[0]?.reviewReason && <PaymentReview reason={item.payments[0].reviewReason} />}</TableCell>
                <TableCell data-label="Items" className="tabular-nums">
                  {item._count.items}
                </TableCell>
                <TableCell data-label="Total" className="font-medium tabular-nums">
                  {formatPrice(item.total)}
                </TableCell>
                <TableCell data-label="Placed" className="whitespace-nowrap text-muted-foreground">
                  {formatDate(item.createdAt)}
                </TableCell>
                <TableCell data-label="Actions" className="text-right">
                  {item.canCancelStale
                    ? <CancelStaleOrders id={item.id} rowActions={{ label: `order ${item.id}`, links: [
                        { label: "View order", href: `/admin/orders/${encodeURIComponent(item.id)}` },
                        { label: "View payments", href: `/admin/payments?orderId=${encodeURIComponent(item.id)}` },
                      ] }} />
                    : <AdminRowActions label={`order ${item.id}`} links={[
                        { label: "View order", href: `/admin/orders/${encodeURIComponent(item.id)}` },
                        { label: "View payments", href: `/admin/payments?orderId=${encodeURIComponent(item.id)}` },
                      ]} />}
                </TableCell>
              </TableRow>
            ))
          ) : (
            <OrdersEmptyRow query={data.query} colSpan={8} />
          )}
        </TableBody>
      </Table>
    </OrdersLayout>
  );
}
