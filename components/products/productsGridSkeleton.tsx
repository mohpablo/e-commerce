import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ProductsGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading products">
      <Skeleton className="mb-6 h-4 w-24" />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4 xl:gap-7">
        {Array.from({ length: count }).map((_, i) => (
          <Card key={i} className="gap-3 pt-0">
            <Skeleton className="aspect-[4/4.6] w-full" />
            <Skeleton className="mx-3 h-3 w-16" />
            <Skeleton className="mx-3 h-4 w-3/4" />
            <div className="space-y-3 px-3">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-11 w-full" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
