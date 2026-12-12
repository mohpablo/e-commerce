import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Truck } from "lucide-react";
import { formatPrice } from "@/lib/format";

export default function DeliveryMethodCard({ shippingInCents }: { shippingInCents: number }) {
  return (
    <Card className="flex-row items-start gap-4 p-5 sm:p-6">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
        <Truck size={20} />
      </div>
      <div className="flex-1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold">Standard delivery</p>
          <Badge variant="secondary">
            {shippingInCents === 0 ? "Free" : formatPrice(shippingInCents / 100)}
          </Badge>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">Arrives in 3–5 business days.</p>
      </div>
    </Card>
  );
}
