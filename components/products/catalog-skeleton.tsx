import { Skeleton } from "@/components/ui/skeleton";
import { ProductsGridSkeleton } from "@/components/products/productsGridSkeleton";

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading catalog"
      className="mx-auto w-[92%] max-w-[1370px] space-y-6 py-10"
    >
      <span className="sr-only">Loading catalog</span>
      <Skeleton className="h-12 w-1/2" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-11 w-full sm:max-w-sm" />
      <ProductsGridSkeleton />
    </div>
  );
}
