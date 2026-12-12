import { AdminEmptyRow, AdminResults, AdminRowActions } from "@/components/admin/AdminTable";
import Link from "next/link";
import { OrderStatusBadge } from "@/components/orders/orderStatusBadge";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatPrice } from "@/lib/format";

import { RecentOrder } from "@/types/order.type";

type RecentOrdersProps = {
  orders: RecentOrder[];
};

export function RecentOrders({ orders }: RecentOrdersProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2"><CardTitle>Recent Orders</CardTitle><Link href="/admin/orders" className="text-sm font-medium text-primary hover:underline">View all orders</Link></div>
        <CardDescription>The latest five orders from your store</CardDescription>
      </CardHeader>

      <CardContent>
        <AdminResults isPending={false}>
          <Table aria-label="Recent orders">
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {orders.length === 0 ? (
                <AdminEmptyRow colSpan={5} title="No orders yet" description="Recent orders will appear here." />
              ) : (
                orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell data-label="Customer">
                      <div>
                        <p className="font-medium">{order.shippingName}</p>
                        <p className="text-xs text-muted-foreground">#{order.id.slice(-8)}</p>
                      </div>
                    </TableCell>

                    <TableCell data-label="Status">
                      <OrderStatusBadge status={order.status} />
                    </TableCell>

                    <TableCell data-label="Total" className="font-medium">{formatPrice(order.total)}</TableCell>

                    <TableCell data-label="Date" className="whitespace-nowrap text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </TableCell>
                    <TableCell data-label="Actions" className="text-right"><AdminRowActions label={`order ${order.id}`} links={[{ label: "View order", href: `/admin/orders/${encodeURIComponent(order.id)}` }]} /></TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </AdminResults>
      </CardContent>
    </Card>
  );
}
