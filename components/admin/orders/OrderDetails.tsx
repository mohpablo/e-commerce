import Link from "next/link";
import { AdvanceOrder, DeleteStaleOrders, EditOrderShipping } from "./AdvanceOrder";
import { OrderStatusBadge } from "@/components/orders/orderStatusBadge";
import { buttonVariants } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency, formatDate, formatPrice } from "@/lib/format";
import type { getAdminOrderById } from "@/services/order/order.service";

type Order = NonNullable<Awaited<ReturnType<typeof getAdminOrderById>>>;
export function OrderDetails({ order }: { order: Order }) {
  const taxAndAdjustments = order.total.minus(order.subtotal).minus(order.shippingCost).toNumber();
  return (
    <div className="space-y-6">
      <Link href="/admin/orders" className="text-sm underline">Back to orders</Link>
      <header className="space-y-2 border-b pb-5"><h1 className="text-4xl font-semibold tracking-tighter">Order #{order.id.slice(-8)}</h1><div><OrderStatusBadge status={order.status} /> <span className="text-sm text-muted-foreground">Placed {formatDate(order.createdAt)}</span></div></header>
      <AdvanceOrder id={order.id} status={order.status} updatedAt={order.updatedAt.toISOString()} />
      {order.canDeleteStale && <DeleteStaleOrders id={order.id} details />}
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="space-y-1 rounded-xl border bg-card p-5"><h2 className="font-semibold">Customer and delivery</h2><p>{order.shippingName} · {order.shippingEmail}</p><p>{order.shippingPhone}</p><p>{order.shippingAddress}, {order.shippingCity}</p>{order.user.role === "USER" && <Link className="text-sm underline" href={`/admin/customers/${encodeURIComponent(order.userId)}`}>View customer</Link>}{(order.status === "PENDING" || order.status === "PROCESSING") && <EditOrderShipping id={order.id} status={order.status} updatedAt={order.updatedAt.toISOString()} shipping={{ name: order.shippingName, email: order.shippingEmail, phone: order.shippingPhone, address: order.shippingAddress, city: order.shippingCity }} />}</section>
        <section className="space-y-1 rounded-xl border bg-card p-5"><h2 className="font-semibold">Totals</h2><p>Subtotal: {formatPrice(Number(order.subtotal))}</p><p>Shipping: {formatPrice(Number(order.shippingCost))}</p><p>Tax / adjustments: {formatPrice(taxAndAdjustments)}</p><p className="font-semibold">Total: {formatPrice(Number(order.total))}</p><p className="text-xs text-muted-foreground">Tax / adjustments are calculated from the stored total.</p></section>
      </div>
      <h2 className="text-xl font-semibold">Items</h2><div className="overflow-hidden rounded-xl border bg-card"><Table aria-label="Order items"><TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Unit price</TableHead><TableHead>Quantity</TableHead><TableHead>Subtotal</TableHead></TableRow></TableHeader><TableBody>{order.items.map(item => <TableRow key={item.id}><TableCell><Link className="underline" href={`/admin/products/${encodeURIComponent(item.productId)}`}>{item.productName}</Link></TableCell><TableCell>{formatPrice(Number(item.unitPrice))}</TableCell><TableCell>{item.quantity}</TableCell><TableCell>{formatPrice(Number(item.subtotal))}</TableCell></TableRow>)}</TableBody></Table></div>
      <h2 className="text-xl font-semibold">Payments</h2><div className="overflow-hidden rounded-xl border bg-card"><Table aria-label="Order payments"><TableHeader><TableRow><TableHead>Transaction</TableHead><TableHead>Status</TableHead><TableHead>Amount</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>{order.payments.map(payment => <TableRow key={payment.id}><TableCell>{payment.paymobTransactionId}</TableCell><TableCell>{payment.status}</TableCell><TableCell>{formatCurrency(payment.amountCents / 100, payment.currency)}</TableCell><TableCell><Link href={`/admin/payments/${encodeURIComponent(payment.id)}`} className={buttonVariants({ variant: "ghost" })}>View</Link></TableCell></TableRow>)}{!order.payments.length && <TableRow><TableCell colSpan={4}>No payments yet.</TableCell></TableRow>}</TableBody></Table></div>
    </div>
  );
}
