import { Badge } from "@/components/ui/badge";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatPrice } from "@/lib/format";

import type { OrderStatus } from "@/lib/generated/prisma/client";
import { RecentOrder } from "@/types/order.type";

const statusStyles: Record<OrderStatus, string> = {
  PENDING: "border-amber-500/30 bg-amber-500/10 text-amber-700",
  PROCESSING: "border-blue-500/30 bg-blue-500/10 text-blue-700",
  SHIPPED: "border-violet-500/30 bg-violet-500/10 text-violet-700",
  DELIVERED: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700",
  CANCELLED: "border-rose-500/30 bg-rose-500/10 text-rose-700",
};

type RecentOrdersProps = {
  orders: RecentOrder[];
};

export function RecentOrders({ orders }: RecentOrdersProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Orders</CardTitle>
        <CardDescription>
          The latest five orders from your store
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {orders.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No orders found.
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{order.shippingName}</p>
                        <p className="text-xs text-muted-foreground">
                          #{order.id.slice(-8)}
                        </p>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant="outline"
                        className={statusStyles[order.status]}
                      >
                        {order.status.toLowerCase()}
                      </Badge>
                    </TableCell>

                    <TableCell className="font-medium">
                      {formatPrice(order.total)}
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
