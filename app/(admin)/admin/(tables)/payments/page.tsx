import Link from "next/link";
import {
  AdminTable,
  AdminEmptyRow,
} from "@/components/admin/tables/adminTable";
import { loadAdminTable } from "@/components/admin/tables/adminTableData";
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

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const data = await loadAdminTable("payments", searchParams, getAdminPayments);
  return (
    <AdminTable
      kind="payments"
      query={data.query}
      total={data.total}
      totalPages={data.totalPages}
      count={data.items.length}
    >
      <Table aria-label="Payments">
        <TableHeader>
          <TableRow>
            <TableHead className="min-w-40">Transaction</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Method</TableHead>
            <TableHead>Amount</TableHead>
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
                <TableCell>{item.order.shippingName}</TableCell>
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
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {formatDate(item.createdAt)}
                </TableCell>
                <TableCell className="text-right">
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
            <AdminEmptyRow kind="payments" query={data.query} colSpan={7} />
          )}
        </TableBody>
      </Table>
    </AdminTable>
  );
}
