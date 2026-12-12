import { Card } from "@/components/ui/card";
import { LockKeyhole, Package, ShieldCheck } from "lucide-react";
import { CheckoutSubmit } from "./checkoutSubmit";

import type { CheckoutPricing } from "@/helpers/checkoutPricing";
import { formatPrice } from "@/lib/format";

type OrderSummaryProps = {
  itemCount: number;
  pricing: CheckoutPricing;
};

export default function OrderSummary({ itemCount, pricing }: OrderSummaryProps) {
  const { lines, subtotalInCents, taxInCents, shippingInCents, totalInCents } = pricing;

  return (
    <aside className="min-w-0 lg:sticky lg:top-24">
      <Card className="gap-0 py-0">
        <div className="border-b border-border bg-muted/40 px-5 py-5 sm:px-7">
          <h2 className="text-lg font-semibold">Order summary</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </p>
        </div>

        <div className="p-5 sm:p-7 space-y-6">
          {/* Cart Items List */}
          <div className="space-y-4 max-h-64 overflow-y-auto pt-3 pr-1">
            {lines.map(({ item, subtotalInCents: lineSubtotalInCents }) => (
              <div key={item.id} className="flex gap-4 items-center">
                <div className="relative flex size-16 shrink-0 items-center justify-center rounded-xl bg-muted">
                  <Package size={28} className="text-muted-foreground" />
                  <span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                    {item.quantity}
                  </span>
                </div>

                <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-sm line-clamp-1">{item.product.name}</h3>
                    <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-semibold text-sm">{formatPrice(lineSubtotalInCents / 100)}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Price Breakdown */}
          <div className="space-y-3 border-t border-border pt-5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatPrice(subtotalInCents / 100)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span className={shippingInCents === 0 ? "font-medium text-success" : undefined}>
                {shippingInCents === 0 ? "Free" : formatPrice(shippingInCents / 100)}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-muted-foreground">Estimated tax</span>
              <span>{formatPrice(taxInCents / 100)}</span>
            </div>
          </div>

          {/* Total */}
          <div className="flex items-end justify-between rounded-xl bg-muted p-4">
            <div>
              <span className="font-semibold">Total</span>
              <p className="text-xs text-muted-foreground">EGP</p>
            </div>
            <p className="text-3xl font-bold tracking-tight">{formatPrice(totalInCents / 100)}</p>
          </div>

          <CheckoutSubmit />

          {/* Secure Checkout */}
          <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <LockKeyhole size={14} />
              Secure payment
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={14} />
              Data protected
            </span>
          </div>

          <p className="text-center text-xs leading-relaxed text-muted-foreground">
            By placing your order, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </Card>
    </aside>
  );
}
