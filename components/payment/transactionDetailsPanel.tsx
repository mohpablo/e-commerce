import Link from "next/link";
import { ArrowRight, RefreshCcw, ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PaymentResultStatus } from "./paymentStatusPanel";


type DetailRow = {
  label: string;
  value: string;
  isStatus?: boolean;
};

export function TransactionDetailsPanel({
  status,
  formattedAmount,
  transactionId,
  orderId,
}: {
  status: PaymentResultStatus;
  formattedAmount: string | null;
  transactionId: string;
  orderId: string;
}) {
  const details: DetailRow[] = [
    ...(formattedAmount ? [{ label: "Amount", value: formattedAmount }] : []),
    { label: "Transaction ID", value: transactionId },
    { label: "Order ID", value: orderId },
    {
      label: "Status",
      value: status.charAt(0).toUpperCase() + status.slice(1),
      isStatus: true,
    },
  ];

  return (
    <div className="flex flex-1 flex-col justify-center px-6 py-7 sm:px-8">
      <h2 className="mb-5 text-sm font-semibold">Transaction details</h2>

      <dl className="space-y-4 text-sm">
        {details.map(({ label, value, isStatus }) => (
          <div key={label} className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">{label}</dt>
            <dd
              className={cn(
                "max-w-[60%] truncate font-medium",
                isStatus && status === "success" && "text-green-600",
                isStatus && status === "pending" && "text-amber-600",
                isStatus && status === "failed" && "text-destructive",
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-7 flex flex-col gap-2.5">
        {status === "failed" ? (
          <Button
            nativeButton={false}
            render={<Link href="/checkout" />}
            className="w-full"
          >
            Try again
            <RefreshCcw className="size-4" />
          </Button>
        ) : (
          <Button
            nativeButton={false}
            render={<Link href="/orders" />}
            className="w-full"
          >
            View my orders
            <ArrowRight className="size-4" />
          </Button>
        )}

        <Button
          nativeButton={false}
          variant="outline"
          render={<Link href="/products" />}
          className="w-full"
        >
          <ShoppingBag className="size-4" />
          Continue shopping
        </Button>
      </div>
    </div>
  );
}
