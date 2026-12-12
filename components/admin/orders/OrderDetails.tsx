import Link from "next/link";
import {
  AdvanceOrder,
  DeleteStaleOrders,
  EditOrderShipping,
} from "./AdvanceOrder";
import { OrderStatusBadge } from "@/components/orders/orderStatusBadge";
import {
  AdminEmptyRow,
  AdminResults,
  AdminRowActions,
  PaymentStatusBadge,
} from "@/components/admin/AdminTable";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate, formatPrice } from "@/lib/format";
import type { getAdminOrderById } from "@/services/order/order.service";

type Order = NonNullable<Awaited<ReturnType<typeof getAdminOrderById>>>;
export function OrderDetails({ order }: { order: Order }) {
  const taxAndAdjustments = order.total
    .minus(order.subtotal)
    .minus(order.shippingCost)
    .toNumber();
  return (
    <div className="space-y-6">
      <Link href="/admin/orders" className="text-sm underline">
        Back to orders
      </Link>
      <header className="space-y-2 border-b pb-5">
        <h1 className="text-4xl font-semibold tracking-tighter">
          Order #{order.id.slice(-8)}
        </h1>
        <div>
          <OrderStatusBadge status={order.status} />{" "}
          <span className="text-sm text-muted-foreground">
            Placed {formatDate(order.createdAt)}
          </span>
        </div>
      </header>
      <AdvanceOrder
        id={order.id}
        status={order.status}
        updatedAt={order.updatedAt.toISOString()}
      />
      {order.canDeleteStale && <DeleteStaleOrders id={order.id} details />}
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="space-y-1 rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Customer and delivery</h2>
          <p>
            {order.shippingName} · {order.shippingEmail}
          </p>
          <p>{order.shippingPhone}</p>
          <p>
            {order.shippingAddress}, {order.shippingCity}
          </p>
          {order.user.role === "USER" && (
            <Link
              className="text-sm underline"
              href={`/admin/customers/${encodeURIComponent(order.userId)}`}
            >
              View customer
            </Link>
          )}
          <EditOrderShipping
            id={order.id}
            status={order.status}
            updatedAt={order.updatedAt.toISOString()}
            shipping={{
              name: order.shippingName,
              email: order.shippingEmail,
              phone: order.shippingPhone,
              address: order.shippingAddress,
              city: order.shippingCity,
            }}
          />
        </section>
        <section className="space-y-1 rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Totals</h2>
          <p>Subtotal: {formatPrice(Number(order.subtotal))}</p>
          <p>Shipping: {formatPrice(Number(order.shippingCost))}</p>
          <p>Tax / adjustments: {formatPrice(taxAndAdjustments)}</p>
          <p className="font-semibold">
            Total: {formatPrice(Number(order.total))}
          </p>
          <p className="text-xs text-muted-foreground">
            Tax / adjustments are calculated from the stored total.
          </p>
        </section>
      </div>
      <h2 className="text-xl font-semibold">Items</h2>
      <AdminResults isPending={false}>
        <Table aria-label="Order items">
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Unit price</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Subtotal</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {order.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell data-label="Product">
                  <Link
                    className="underline"
                    href={`/admin/products/${encodeURIComponent(item.productId)}`}
                  >
                    {item.productName}
                  </Link>
                </TableCell>
                <TableCell data-label="Unit price">
                  {formatPrice(Number(item.unitPrice))}
                </TableCell>
                <TableCell data-label="Quantity">{item.quantity}</TableCell>
                <TableCell data-label="Subtotal">
                  {formatPrice(Number(item.subtotal))}
                </TableCell>
                <TableCell data-label="Actions" className="text-right">
                  <AdminRowActions
                    label={item.productName}
                    links={[
                      {
                        label: "View product",
                        href: `/admin/products/${encodeURIComponent(item.productId)}`,
                      },
                    ]}
                  />
                </TableCell>
              </TableRow>
            ))}
            {!order.items.length && (
              <AdminEmptyRow
                colSpan={5}
                title="No items"
                description="This order has no items."
              />
            )}
          </TableBody>
        </Table>
      </AdminResults>
      <h2 className="text-xl font-semibold">Payments</h2>
      <AdminResults isPending={false}>
        <Table aria-label="Order payments">
          <TableHeader>
            <TableRow>
              <TableHead>Transaction</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {order.payments.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell data-label="Transaction">
                  {payment.paymobTransactionId}
                </TableCell>
                <TableCell data-label="Status">
                  <PaymentStatusBadge status={payment.status} />
                </TableCell>
                <TableCell data-label="Amount">
                  {formatCurrency(payment.amountCents / 100, payment.currency)}
                </TableCell>
                <TableCell data-label="Actions" className="text-right">
                  <AdminRowActions
                    label={`payment ${payment.id}`}
                    links={[
                      {
                        label: "View payment",
                        href: `/admin/payments/${encodeURIComponent(payment.id)}`,
                      },
                    ]}
                  />
                </TableCell>
              </TableRow>
            ))}
            {!order.payments.length && (
              <AdminEmptyRow
                colSpan={4}
                title="No payments yet"
                description="Payments for this order will appear here."
              />
            )}
          </TableBody>
        </Table>
      </AdminResults>
    </div>
  );
}
