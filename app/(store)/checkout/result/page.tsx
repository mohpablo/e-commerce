import { PaymentResultStatus, PaymentStatusPanel } from "@/components/payment/paymentStatusPanel";
import { TransactionDetailsPanel } from "@/components/payment/transactionDetailsPanel";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";
import type { PaymobRedirectCallbackParams } from "@/types/payment.type";
;

type PageProps = {
  searchParams: Promise<PaymobRedirectCallbackParams>;
};

export default async function ResultPage({ searchParams }: PageProps) {
  const params = await searchParams;

  const status: PaymentResultStatus =
    params.success === "true"
      ? "success"
      : params.pending === "true"
        ? "pending"
        : "failed";

  const amount = Number(params.amount_cents);
  const formattedAmount =
    params.amount_cents && Number.isFinite(amount) && amount >= 0
      ? formatPrice(amount / 100)
      : null;

  return (
    <section className="flex min-h-[75vh] items-center justify-center px-4 py-10">
      <Card className="w-full max-w-3xl overflow-hidden shadow-sm">
        <CardContent className="flex flex-col p-0 md:flex-row">
          <PaymentStatusPanel status={status} />
          <TransactionDetailsPanel
            status={status}
            formattedAmount={formattedAmount}
            transactionId={params.id || "Unavailable"}
            orderId={params.order || "Unavailable"}
          />
        </CardContent>
      </Card>
    </section>
  );
}