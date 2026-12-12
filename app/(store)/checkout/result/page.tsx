import { redirect } from "next/navigation";
import { PaymentStatusPanel, type PaymentResultStatus } from "@/components/payment/paymentStatusPanel";
import { TransactionDetailsPanel } from "@/components/payment/transactionDetailsPanel";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import { getCurrentUser } from "@/lib/session";
import { getUserOrderResult } from "@/services/order/order.service";

export default async function ResultPage({ searchParams }: { searchParams: Promise<{ orderId?: string | string[] }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { orderId } = await searchParams;
  const order = typeof orderId === "string" && orderId
    ? await getUserOrderResult(user.id, orderId)
    : null;
  const status: PaymentResultStatus = !order || order.status === "PENDING"
    ? "pending"
    : order.status === "CANCELLED" ? "failed" : "success";

  return (
    <section className="flex min-h-[75vh] items-center justify-center px-4 py-10">
      <Card className="w-full max-w-3xl overflow-hidden shadow-sm">
        <CardContent className="flex flex-col p-0 md:flex-row">
          <PaymentStatusPanel status={status} />
          <TransactionDetailsPanel
            status={status}
            formattedAmount={order ? formatPrice(Number(order.total)) : null}
            transactionId={order?.payments[0]?.paymobTransactionId ?? "Unavailable"}
            orderId={order?.id ?? "Unavailable"}
          />
        </CardContent>
      </Card>
    </section>
  );
}
