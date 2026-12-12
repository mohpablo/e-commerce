import { Suspense } from "react";

import { ProductsGridSkeleton } from "@/components/products/productsGridSkeleton";
import { ProductsResults } from "@/components/products/productsResults";
import { SearchForm } from "@/components/common/searchForm";
import { Reveal } from "@/components/store/reveal";

type SearchParams = Promise<{
  page?: string;
  q?: string;
}>;

export default async function CategoryPage({
  params,
  searchParams,
}: PageProps<"/categories/[slug]"> & {
  searchParams: SearchParams;
}) {
  const { slug } = await params;
  const { page: pageParam, q = "" } = await searchParams;

  const page = Math.max(1, Number.parseInt(pageParam ?? "1", 10) || 1);

  const categoryTitle = slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return (
    <main className="min-h-screen">
      <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {/* Page Header */}
        <header className="mb-6 space-y-3 sm:mb-8">
          <Reveal>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-xs font-medium tracking-wide text-primary">
              CATEGORY COLLECTION
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              {categoryTitle}
            </h1>
          </Reveal>

          <Reveal delay={0.12}>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Explore our {categoryTitle.toLowerCase()} collection and find
              exactly what you are looking for.
            </p>
          </Reveal>
        </header>

        {/* Search */}
        <Reveal delay={0.18}>
          <div className="mb-8 rounded-2xl border border-border/70 bg-card/70 p-3 shadow-sm backdrop-blur-xl sm:p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div className="min-w-0">
                <h2 className="text-sm font-semibold tracking-tight sm:text-base">
                  Looking for something specific?
                </h2>

                <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                  Search inside this collection.
                </p>
              </div>

              <Suspense
                fallback={
                  <div className="h-11 w-full animate-pulse rounded-xl bg-muted sm:max-w-sm" />
                }
              >
                <SearchForm />
              </Suspense>
            </div>
          </div>
        </Reveal>

        {/* Category Results */}
        <section
          aria-label={`${categoryTitle} product results`}
          className="min-w-0"
        >
          <Suspense
            key={`${slug}-${page}-${q}`}
            fallback={<ProductsGridSkeleton />}
          >
            <ProductsResults page={page} q={q} category={slug} />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
