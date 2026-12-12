import { Suspense } from "react";

import { ProductSortSelect } from "@/components/products/productSort";
import { ProductsResults } from "@/components/products/productsResults";
import { ProductsGridSkeleton } from "@/components/products/productsGridSkeleton";
import { SearchForm } from "@/components/common/searchForm";
import { Reveal } from "@/components/store/reveal";

type SearchParams = Promise<{
  page?: string;
  sort?: string;
  q?: string;
}>;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { page: pageParam, sort = "newest", q = "" } = await searchParams;

  const page = Math.max(1, Number.parseInt(pageParam ?? "1", 10) || 1);

  return (
    <main className="min-h-screen">
      <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Page Header */}
        <header className="mb-6 space-y-3 sm:mb-8">
          <Reveal>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-xs font-medium tracking-wide text-primary">
              PRODUCT CATALOG
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Explore Products
            </h1>
          </Reveal>

          <Reveal delay={0.12}>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Discover our collection and find exactly what you are looking for.
            </p>
          </Reveal>
        </header>

        {/* Toolbar: search and sort share one row so the card stays compact */}
        <Reveal delay={0.18}>
          <div className="mb-8 rounded-2xl border border-border/70 bg-card/70 p-3 shadow-sm backdrop-blur-xl sm:p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <Suspense
                fallback={
                  <div className="h-11 w-full animate-pulse rounded-xl bg-muted sm:max-w-sm" />
                }
              >
                <SearchForm />
              </Suspense>

              <div className="flex shrink-0 items-center gap-3 border-t border-border/60 pt-3 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                <span className="shrink-0 text-sm font-medium text-muted-foreground">
                  Sort by
                </span>

                <div className="min-w-0 sm:w-52">
                  <Suspense
                    fallback={
                      <div className="h-10 w-full animate-pulse rounded-lg bg-muted" />
                    }
                  >
                    <ProductSortSelect value={sort} className="w-full" />
                  </Suspense>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Results */}
        <section aria-label="Product results" className="min-w-0">
          <Suspense
            key={`${page}-${sort}-${q}`}
            fallback={<ProductsGridSkeleton />}
          >
            <ProductsResults page={page} sort={sort} q={q} />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
