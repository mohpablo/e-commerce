import Link from "next/link";
import { OrderStatusBadge } from "@/components/orders/orderStatusBadge";
import { AdminEmptyRow, AdminPagination, AdminResults, AdminRowActions } from "@/components/admin/AdminTable";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency, formatDate, formatPrice } from "@/lib/format";
import type { getAdminCustomerById } from "@/services/user/user.service";
import type { getAdminCustomerOrders } from "@/services/order/order.service";

type Customer = NonNullable<Awaited<ReturnType<typeof getAdminCustomerById>>>;
type Orders = Awaited<ReturnType<typeof getAdminCustomerOrders>>;
export function CustomerDetails({ customer, data }: { customer: Customer; data: Orders }) {
  const base = `/admin/customers/${encodeURIComponent(customer.id)}`;
  return <div className="space-y-6">
    <Link href="/admin/customers" className="text-sm underline">Back to customers</Link>
    <header className="border-b pb-5"><h1 className="text-4xl font-semibold tracking-tighter">{customer.name}</h1><p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">{customer.email} <Badge variant={customer.emailVerified ? "outline" : "secondary"}>{customer.emailVerified ? "Verified" : "Unverified"}</Badge></p></header>
    <dl className="grid gap-4 rounded-xl border bg-card p-5 sm:grid-cols-2"><div><dt className="text-sm text-muted-foreground">Orders</dt><dd>{customer._count.orders}</dd></div><div><dt className="text-sm text-muted-foreground">Total spending (successful payments)</dt><dd>{customer.spending.length ? customer.spending.map((entry) => <p key={entry.currency}>{formatCurrency(entry.amount, entry.currency)}</p>) : "—"}</dd></div><div><dt className="text-sm text-muted-foreground">Joined</dt><dd>{formatDate(customer.createdAt)}</dd></div><div><dt className="text-sm text-muted-foreground">Updated</dt><dd>{formatDate(customer.updatedAt)}</dd></div></dl>
    <h2 className="text-xl font-semibold">Orders ({data.total})</h2>
    <AdminResults isPending={false}>
      <Table aria-label="Customer orders">
        <TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Status</TableHead><TableHead>Total</TableHead><TableHead>Placed</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
        <TableBody>
          {data.orders.map(order => <TableRow key={order.id}>
            <TableCell data-label="Order">#{order.id.slice(-8)}</TableCell>
            <TableCell data-label="Status"><OrderStatusBadge status={order.status} /></TableCell>
            <TableCell data-label="Total">{formatPrice(Number(order.total))}</TableCell>
            <TableCell data-label="Placed">{formatDate(order.createdAt)}</TableCell>
            <TableCell data-label="Actions" className="text-right"><AdminRowActions label={`order ${order.id}`} links={[{ label: "View order", href: `/admin/orders/${encodeURIComponent(order.id)}` }]} /></TableCell>
          </TableRow>)}
          {!data.orders.length && <AdminEmptyRow colSpan={5} title="No orders yet" description="Orders for this customer will appear here." />}
        </TableBody>
      </Table>
    </AdminResults>
    <AdminPagination page={data.page} totalPages={data.pages} total={data.total} count={data.orders.length} isPending={false}
      previousHref={data.page > 1 ? `${base}?page=${data.page - 1}` : undefined}
      nextHref={data.page < data.pages ? `${base}?page=${data.page + 1}` : undefined} />
  </div>;
}
