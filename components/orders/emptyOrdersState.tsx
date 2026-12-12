import { Card } from "@/components/ui/card";
import Link from "next/link";
import { PackageOpen } from "lucide-react";

import { Button } from "@/components/ui/button";

export function EmptyOrdersState() {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-md items-center justify-center px-4 py-12">
      <Card className="w-full items-center gap-0 p-8 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
          <PackageOpen className="h-6 w-6 text-muted-foreground" />
        </div>
        <h1 className="text-3xl font-semibold tracking-tighter">No orders yet</h1>
        <p className="mt-1.5 max-w-[22ch] text-sm text-muted-foreground">
          Your placed orders will appear here with status and details.
        </p>
        <Button
          className="mt-6 min-h-11 px-6"
          render={<Link href="/products" />}
          nativeButton={false}
        >
          Browse products
        </Button>
      </Card>
    </div>
  );
}
