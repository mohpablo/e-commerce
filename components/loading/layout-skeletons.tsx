import { StoreLogo } from "@/components/common/storeLogo";
import { Skeleton } from "@/components/ui/skeleton";

export function StoreHeaderSkeleton() {
  return (
    <header
      className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur"
      role="status"
      aria-label="Loading store navigation"
    >
      <span className="sr-only">Loading store navigation</span>
      <div className="mx-auto grid h-16 w-[92%] max-w-[1370px] grid-cols-[1fr_auto] items-center gap-2 lg:grid-cols-[1fr_auto_1fr]">
        <StoreLogo />
        <div className="hidden items-center gap-5 lg:flex" aria-hidden="true">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="flex justify-end gap-2" aria-hidden="true">
          <Skeleton className="size-8" />
          <Skeleton className="size-8" />
          <Skeleton className="size-8" />
        </div>
      </div>
    </header>
  );
}

export function StoreFooterSkeleton() {
  return (
    <footer className="border-t bg-card" aria-hidden="true">
      <div className="mx-auto grid w-[92%] max-w-[1370px] gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div className="space-y-4" key={i}>
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-4 w-28" />
          </div>
        ))}
      </div>
    </footer>
  );
}

export function AdminLayoutSkeleton() {
  return (
    <div
      className="flex min-h-screen bg-background"
      role="status"
      aria-label="Loading store operations"
    >
      <span className="sr-only">Loading store operations</span>
      <aside
        className="hidden w-64 shrink-0 border-r bg-sidebar p-4 md:block"
        aria-hidden="true"
      >
        <Skeleton className="mb-12 h-8 w-32" />
        <div className="space-y-6">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-5 w-24" />
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <div
          className="flex h-16 items-center justify-between border-b bg-card px-4 sm:px-6"
          aria-hidden="true"
        >
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-6 w-24" />
        </div>
        <div
          className="mx-auto max-w-[1600px] space-y-5 p-4 sm:p-6 xl:p-8"
          aria-hidden="true"
        >
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-12 w-56 max-w-full" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
      </div>
    </div>
  );
}
