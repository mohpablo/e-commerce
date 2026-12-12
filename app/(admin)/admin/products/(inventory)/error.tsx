"use client";

import { Button } from "@/components/ui/button";

export default function InventoryError({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="space-y-4 rounded-xl border bg-card p-6">
      <h1 className="text-xl font-semibold">Unable to load inventory</h1>
      <p className="text-sm text-muted-foreground">
        Try again to load your products and filters.
      </p>
      <Button type="button" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
