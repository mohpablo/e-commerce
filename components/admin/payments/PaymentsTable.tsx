import Link from "next/link";
import { PaymentsLayout, PaymentsEmptyRow } from "./PaymentsLayout";
import type { AdminPaymentsQuery } from "@/types/payment.type";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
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

const labels = {
  PENDING: "Pending",
  SUCCESS: "Successful",
  FAILED: "Failed",
  REFUNDED: "Refunded",
} as const;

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
                <TableCell className="font-mono [overflow-wrap:anywhere]">
                  {item.paymobTransactionId}
                </TableCell>
                <TableCell className="font-mono">#{item.orderId.slice(-8)}</TableCell>
                <TableCell>{item.order.shippingName}</TableCell>
                <TableCell>Paymob</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      item.status === "FAILED" ? "destructive" : "outline"
                    }
                    className={
                      item.status === "SUCCESS"
                        ? "border-success/50 text-success"
                        : undefined
                    }
                  >
                    {labels[item.status]}
                  </Badge>
                </TableCell>
                <TableCell>
                  {[item.paymentMethod, item.cardSubType]
                    .filter(Boolean)
                    .join(" / ") || "—"}
                </TableCell>
                <TableCell className="font-medium tabular-nums">
                  {formatCurrency(item.amountCents / 100, item.currency)}
                </TableCell>
                <TableCell>{item.currency}</TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {formatDate(item.createdAt)}
                </TableCell>
                <TableCell className="text-right">
                  <Link href={`/admin/payments/${encodeURIComponent(item.id)}`} className={buttonVariants({ variant: "ghost" })} aria-label={`View payment ${item.id}`}>View</Link>
                  <Link
                    href={`/admin/orders?orderId=${encodeURIComponent(item.orderId)}`}
                    className={buttonVariants({ variant: "ghost" })}
                    aria-label={`View order for transaction ${item.paymobTransactionId}`}
                  >
                    Order
                  </Link>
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
