import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { formatCurrency, formatDate, formatPrice } from "@/lib/format";
import type { getAdminPaymentById } from "@/services/payment/payment.service";
import { PaymentStatusBadge } from "@/components/admin/AdminTable";
import { PaymentReview } from "./PaymentReview";
import { OrderStatusBadge } from "@/components/orders/orderStatusBadge";

type Payment = NonNullable<Awaited<ReturnType<typeof getAdminPaymentById>>>;
export function PaymentDetails({ payment }: { payment: Payment }) {
  const fields = {
    Provider: "Paymob", Customer: payment.order?.shippingName ?? "—", Email: payment.order?.shippingEmail ?? "—",
    Status: <PaymentStatusBadge status={payment.status} />, Amount: formatCurrency(payment.amountCents / 100, payment.currency),
    Method: [payment.paymentMethod, payment.cardSubType].filter(Boolean).join(" / ") || "—",
    Card: payment.maskedPan || "—", "Provider order": payment.paymobOrderId ?? "—",
    Created: formatDate(payment.createdAt), Updated: formatDate(payment.updatedAt),
  };
  return <div className="space-y-6">
    <Link href="/admin/payments" className="text-sm underline">Back to payments</Link>
    <header className="border-b pb-5"><h1 className="text-4xl font-semibold tracking-tighter">Payment details</h1><p className="text-sm text-muted-foreground">Transaction {payment.paymobTransactionId}</p></header>
    <dl className="grid gap-4 rounded-xl border bg-card p-6 sm:grid-cols-2">{Object.entries(fields).map(([label, value]) => <div key={label}><dt className="text-sm text-muted-foreground">{label}</dt><dd className="font-medium break-words">{value}</dd></div>)}</dl>
    {payment.reviewReason && <section className="space-y-2 rounded-xl border bg-card p-6" aria-label="Payment review">
      <PaymentReview reason={payment.reviewReason} details />
      <p className="text-sm">Reconcile this transaction in Paymob and issue a manual refund if appropriate.</p>
    </section>}
    <section className="space-y-2 rounded-xl border bg-card p-6">
      <h2 className="font-semibold">Related order</h2>
      {payment.order && payment.orderId ? <>
        <p className="flex flex-wrap items-center gap-2">#{payment.orderId.slice(-8)} <OrderStatusBadge status={payment.order.status} /> · {formatPrice(Number(payment.order.total))}</p>
        <Link href={`/admin/orders/${encodeURIComponent(payment.orderId)}`} className={buttonVariants({ variant: "outline" })}>View order</Link>
      </> : <p className="text-sm text-muted-foreground">
        {payment.orderReference ? `Original order: ${payment.orderReference}. No order is currently linked.` : "No local order is linked to this payment."}
      </p>}
    </section>
  </div>;
}
