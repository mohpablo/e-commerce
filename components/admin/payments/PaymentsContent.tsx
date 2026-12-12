"use client";

import { ChevronLeft, ChevronRight, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePayments } from "@/contexts/paymentsContext";
import { paymentsHref } from "./paymentsQuery";
import type { AdminPaymentsQuery } from "@/types/payment.type";

export function PaymentsContent({ children }: { children: React.ReactNode }) {
  const { isPending } = usePayments();
  return (
    <div
      className="relative overflow-hidden rounded-lg border bg-card"
      aria-busy={isPending}
    >
      {isPending && (
        <div
          role="status"
          className="absolute inset-0 z-20 flex justify-center bg-background/60 pt-12 backdrop-blur-[1px]"
        >
          <span className="sr-only">Updating results</span>
          <LoaderCircle
            className="size-6 text-muted-foreground motion-safe:animate-spin"
            aria-hidden="true"
          />
        </div>
      )}
      <div
        inert={isPending || undefined}
        className={isPending ? "opacity-50" : undefined}
      >
        {children}
      </div>
    </div>
  );
}

export function PaymentsPagination({
  query,
  total,
  totalPages,
  count,
}: {
  query: AdminPaymentsQuery;
  total: number;
  totalPages: number;
  count: number;
}) {
  const { isPending, navigate } = usePayments();
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted-foreground">
        {total} {total === 1 ? "result" : "results"} · {count} on this page
      </p>
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">
          Page {query.page} of {totalPages}
        </span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Previous page"
          disabled={isPending || query.page <= 1}
          onClick={() =>
            navigate(paymentsHref({ ...query, page: query.page - 1 }))
          }
        >
          <ChevronLeft />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Next page"
          disabled={isPending || query.page >= totalPages}
          onClick={() =>
            navigate(paymentsHref({ ...query, page: query.page + 1 }))
          }
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}
