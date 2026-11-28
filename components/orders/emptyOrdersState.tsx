import Link from "next/link";
import { PackageOpen } from "lucide-react";

import { Button } from "@/components/ui/button";

export function EmptyOrdersState() {
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-md items-center justify-center px-4 py-12">
      <div className="flex w-full flex-col items-center rounded-xl border border-dashed bg-card p-10 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
          <PackageOpen className="h-6 w-6 text-muted-foreground" />
        </div>
        <h2 className="text-base font-semibold text-foreground">
          No orders yet
        </h2>
        <p className="mt-1.5 max-w-[22ch] text-sm text-muted-foreground">
          Your placed orders will appear here with status and details.
        </p>
        <Button
          className="mt-6 rounded-full px-6"
          render={<Link href="/products" />}
          nativeButton={false}
        >
          Browse products
        </Button>
      </div>
    </main>
  );
}