import { Skeleton } from "@/components/ui/skeleton";

export function AdminTableSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-label={`Loading ${label}`} className="space-y-6">
      <span className="sr-only">Loading {label}</span>
      <div className="space-y-3 border-b pb-5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-12 w-64 max-w-full" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="space-y-4 rounded-xl border bg-card p-4">
        <Skeleton className="h-9 w-full" />
        <div className="grid gap-3 sm:grid-cols-2">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="grid grid-cols-4 gap-4 border-b bg-muted p-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-4 w-3/4" />
          ))}
        </div>
        {Array.from({ length: 5 }, (_, row) => (
          <div
            key={row}
            className="grid grid-cols-4 gap-4 border-b p-4 last:border-0"
          >
            {Array.from({ length: 4 }, (_, col) => (
              <Skeleton key={col} className="h-5 w-3/4" />
            ))}
          </div>
        ))}
      </div>
      <div className="flex justify-between">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-9 w-28" />
      </div>
    </div>
  );
}
