import { Skeleton } from "@/components/ui/skeleton";

export default function PaymentResultLoading() {
  return (
    <section
      role="status"
      aria-label="Loading payment result"
      className="flex min-h-[75vh] items-center justify-center px-4 py-10"
    >
      <span className="sr-only">Loading payment result</span>
      <div className="grid w-full max-w-3xl overflow-hidden rounded-xl border bg-card md:grid-cols-2">
        <div className="space-y-4 p-8">
          <Skeleton className="size-12 rounded-full" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-full" />
        </div>
        <div className="space-y-4 border-t p-8 md:border-t-0 md:border-l">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
    </section>
  );
}
