import { AdminRowActions, PaymentStatusBadge } from "@/components/admin/AdminTable";
import { PaymentReview } from "./PaymentReview";
import { PaymentsLayout, PaymentsEmptyRow } from "./PaymentsLayout";
import type { AdminPaymentsQuery } from "@/types/payment.type";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/format";
import { getAdminPayments } from "@/services/payment/payment.service";

export function PaymentsTable({ data }: { data: Awaited<ReturnType<typeof getAdminPayments>> & { query: AdminPaymentsQuery } }) {
  return (
    <PaymentsLayout
      query={data.query}
      total={data.total}
      totalPages={data.totalPages}
      count={data.items.length}
    >
      <Table aria-label="Payments">
        <TableHeader>
          <TableRow>
            <TableHead className="min-w-40">Transaction</TableHead>
            <TableHead>Order</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Provider</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Method</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Currency</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.items.length ? (
            data.items.map((item) => (
              <TableRow key={item.id}>
                <TableCell data-label="Transaction" className="font-mono [overflow-wrap:anywhere]">
                  {item.paymobTransactionId}
                  {item.paymobOrderId && <div className="text-xs text-muted-foreground">Paymob order {item.paymobOrderId}</div>}
                </TableCell>
                <TableCell data-label="Order" className="font-mono">
                  {item.orderId ? `#${item.orderId.slice(-8)}` : item.orderReference
                    ? `#${item.orderReference.slice(-8)} (detached)` : "Unmatched"}
                </TableCell>
                <TableCell data-label="Customer">{item.order?.shippingName ?? "—"}</TableCell>
                <TableCell data-label="Provider">Paymob</TableCell>
                <TableCell data-label="Status">
                  <div className="space-y-1">
                    <PaymentStatusBadge status={item.status} />
                    {item.reviewReason && <PaymentReview reason={item.reviewReason} details />}
                  </div>
                </TableCell>
                <TableCell data-label="Method">
                  {[item.paymentMethod, item.cardSubType]
                    .filter(Boolean)
                    .join(" / ") || "—"}
                </TableCell>
                <TableCell data-label="Amount" className="font-medium tabular-nums">
                  {formatCurrency(item.amountCents / 100, item.currency)}
                </TableCell>
                <TableCell data-label="Currency">{item.currency}</TableCell>
                <TableCell data-label="Created" className="whitespace-nowrap text-muted-foreground">
                  {formatDate(item.createdAt)}
                </TableCell>
                <TableCell data-label="Actions" className="text-right">
                  <AdminRowActions label={`payment ${item.id}`} links={[
                    { label: "View payment", href: `/admin/payments/${encodeURIComponent(item.id)}` },
                    ...(item.orderId ? [{ label: "View order", href: `/admin/orders?orderId=${encodeURIComponent(item.orderId)}` }] : []),
                  ]} />
                </TableCell>
              </TableRow>
            ))
          ) : (
            <PaymentsEmptyRow query={data.query} colSpan={10} />
          )}
        </TableBody>
      </Table>
    </PaymentsLayout>
  );
}
