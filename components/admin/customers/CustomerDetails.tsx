import Link from "next/link";
import { OrderStatusBadge } from "@/components/orders/orderStatusBadge";
import { buttonVariants } from "@/components/ui/button";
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
    <header className="border-b pb-5"><h1 className="text-4xl font-semibold tracking-tighter">{customer.name}</h1><p className="text-sm text-muted-foreground">{customer.email} · {customer.emailVerified ? "Verified" : "Unverified"}</p></header>
    <dl className="grid gap-4 rounded-xl border bg-card p-5 sm:grid-cols-2"><div><dt className="text-sm text-muted-foreground">Orders</dt><dd>{customer._count.orders}</dd></div><div><dt className="text-sm text-muted-foreground">Total spending (successful payments)</dt><dd>{customer.spending.length ? customer.spending.map((entry) => <p key={entry.currency}>{formatCurrency(entry.amount, entry.currency)}</p>) : "—"}</dd></div><div><dt className="text-sm text-muted-foreground">Joined</dt><dd>{formatDate(customer.createdAt)}</dd></div><div><dt className="text-sm text-muted-foreground">Updated</dt><dd>{formatDate(customer.updatedAt)}</dd></div></dl>
    <h2 className="text-xl font-semibold">Orders ({data.total})</h2>
    <div className="overflow-hidden rounded-xl border bg-card"><Table aria-label="Customer orders"><TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Status</TableHead><TableHead>Total</TableHead><TableHead>Placed</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>{data.orders.map(order => <TableRow key={order.id}><TableCell>#{order.id.slice(-8)}</TableCell><TableCell><OrderStatusBadge status={order.status} /></TableCell><TableCell>{formatPrice(Number(order.total))}</TableCell><TableCell>{formatDate(order.createdAt)}</TableCell><TableCell><Link href={`/admin/orders/${encodeURIComponent(order.id)}`} className={buttonVariants({ variant: "ghost" })}>View</Link></TableCell></TableRow>)}{!data.orders.length && <TableRow><TableCell colSpan={5}>No orders yet.</TableCell></TableRow>}</TableBody></Table></div>
    <div className="flex items-center gap-3"><span>Page {data.page} of {data.pages}</span>{data.page > 1 && <Link className={buttonVariants({ variant: "outline" })} href={`${base}?page=${data.page - 1}`}>Previous</Link>}{data.page < data.pages && <Link className={buttonVariants({ variant: "outline" })} href={`${base}?page=${data.page + 1}`}>Next</Link>}</div>
  </div>;
}
