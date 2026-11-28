import { CheckCircle2, Clock3, Headset, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type PaymentResultStatus = "success" | "pending" | "failed";

const statusCopy: Record<
  PaymentResultStatus,
  { title: string; description: string; badgeLabel: string }
> = {
  success: {
    title: "Payment Successful!",
    description:
      "Your payment has been completed successfully. Thank you for your purchase!",
    badgeLabel: "Payment completed",
  },
  pending: {
    title: "Payment Processing",
    description:
      "Your payment is currently being processed. We'll update your order once it's confirmed.",
    badgeLabel: "Awaiting confirmation",
  },
  failed: {
    title: "Payment Failed",
    description:
      "Unfortunately, your payment couldn't be completed. You can try again or contact our support team.",
    badgeLabel: "Payment unsuccessful",
  },
};

export function PaymentStatusPanel({
  status,
}: {
  status: PaymentResultStatus;
}) {
  const copy = statusCopy[status];

  return (
    <div className="flex flex-col items-center justify-center border-b bg-muted/20 px-6 py-8 text-center md:w-[40%] md:border-r md:border-b-0">
      <div
        className={cn(
          "mb-4 flex size-16 items-center justify-center rounded-full",
          status === "success" && "bg-green-500/10",
          status === "pending" && "bg-amber-500/10",
          status === "failed" && "bg-destructive/10",
        )}
      >
        {status === "success" && (
          <CheckCircle2 className="size-9 text-green-600" strokeWidth={1.7} />
        )}
        {status === "pending" && (
          <Clock3 className="size-9 text-amber-600" strokeWidth={1.7} />
        )}
        {status === "failed" && (
          <XCircle className="size-9 text-destructive" strokeWidth={1.7} />
        )}
      </div>

      <Badge
        variant="outline"
        className={cn(
          status === "success" && "bg-green-500/10 text-green-600",
          status === "pending" && "bg-amber-500/10 text-amber-600",
          status === "failed" && "bg-destructive/10 text-destructive",
        )}
      >
        {copy.badgeLabel}
      </Badge>

      <h1 className="mt-3 text-xl font-bold tracking-tight">{copy.title}</h1>

      <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
        {copy.description}
      </p>

      <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
        <Headset className="size-4" />
        Need help? Contact our support team.
      </div>
    </div>
  );
}
