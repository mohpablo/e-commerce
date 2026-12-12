import { Badge } from "@/components/ui/badge";
import type { PaymentReviewReason } from "@/lib/generated/prisma/enums";

const reasons: Record<PaymentReviewReason, string> = {
  UNKNOWN_ORDER: "No local order matches the Paymob order ID.",
  MISSING_PROVIDER_ORDER: "The callback had no valid signed Paymob order ID.",
  ORDER_DELETED: "The related order was deleted.",
  CANCELLED_ORDER: "Payment arrived for a cancelled order.",
  EXPIRED_RESERVATION: "Payment arrived after the stock reservation was released.",
  LEGACY_ORDER: "The pending order had no stock reservation.",
  ADDITIONAL_PAYMENT: "A different payment was reported after the order had already progressed.",
  AMOUNT_OR_CURRENCY_MISMATCH: "The payment amount or currency differs from the order.",
};

export function PaymentReview({ reason, details = false }: { reason: PaymentReviewReason; details?: boolean }) {
  return <div className="space-y-1">
    <Badge variant="outline">Needs review</Badge>
    {details && <p className="text-sm text-muted-foreground">{reasons[reason]}</p>}
  </div>;
}
