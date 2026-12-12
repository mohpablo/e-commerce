import { Skeleton } from "@/components/ui/skeleton";

function LoadingRegion({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div role="status" aria-label={label} className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

function Heading() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-12 w-2/3 max-w-md" />
      <Skeleton className="h-4 w-3/4 max-w-lg" />
    </div>
  );
}

function Panel({ className = "" }: { className?: string }) {
  return (
    <div className={`space-y-4 rounded-xl border bg-card p-6 ${className}`}>
      <Skeleton className="h-6 w-1/2" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="h-11 w-full" />
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <LoadingRegion label="Loading storefront">
      <div className="bg-muted">
        <div className="mx-auto grid w-[92%] max-w-[1370px] items-center gap-8 py-12 md:min-h-[600px] md:grid-cols-2">
          <div className="space-y-6">
            <Heading />
            <Skeleton className="h-11 w-48" />
          </div>
          <Skeleton className="aspect-square max-h-[480px] w-full" />
        </div>
      </div>
      <div className="mx-auto w-[92%] max-w-[1370px] space-y-8 py-16">
        <Heading />
        <Skeleton className="h-64 w-full" />
      </div>
    </LoadingRegion>
  );
}

export function ProductSkeleton() {
  return (
    <LoadingRegion
      label="Loading product"
      className="mx-auto w-[92%] max-w-[1370px] space-y-6 py-8"
    >
      <Skeleton className="h-4 w-48" />
      <div className="grid gap-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-[5vw]">
        <Skeleton className="aspect-square w-full" />
        <div className="space-y-6">
          <Heading />
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    </LoadingRegion>
  );
}

export function CartSkeleton() {
  return (
    <LoadingRegion
      label="Loading cart"
      className="mx-auto w-[92%] max-w-6xl space-y-8 py-10 md:py-16"
    >
      <Heading />
      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <Panel />
          <Panel />
        </div>
        <Panel className="h-fit" />
      </div>
    </LoadingRegion>
  );
}

export function CheckoutSkeleton() {
  return (
    <LoadingRegion
      label="Loading checkout"
      className="mx-auto w-[92%] max-w-6xl space-y-8 py-10 md:py-16"
    >
      <Heading />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <Panel />
          <Panel />
        </div>
        <Panel className="h-fit" />
      </div>
    </LoadingRegion>
  );
}

export function OrdersSkeleton() {
  return (
    <LoadingRegion
      label="Loading orders"
      className="mx-auto w-[92%] max-w-3xl space-y-6 py-10 md:py-16"
    >
      <Heading />
      <Panel />
      <Panel />
    </LoadingRegion>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <LoadingRegion label="Loading dashboard" className="space-y-6">
      <Heading />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Panel key={i} />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel />
        <Panel />
      </div>
    </LoadingRegion>
  );
}

export function AdminFormSkeleton() {
  return (
    <LoadingRegion label="Loading product form" className="space-y-6">
      <Heading />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel />
        <Panel />
      </div>
    </LoadingRegion>
  );
}

export function AdminListSkeleton({ label, rows = 5 }: { label: string; rows?: number }) {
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
        <div className="hidden grid-cols-4 gap-4 border-b bg-muted p-4 md:grid">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-4 w-3/4" />
          ))}
        </div>
        {Array.from({ length: rows }, (_, row) => (
          <div
            key={row}
            className="space-y-3 border-b p-4 last:border-0 md:grid md:grid-cols-4 md:gap-4 md:space-y-0"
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
