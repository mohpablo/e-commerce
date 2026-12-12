import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { Suspense } from "react";

import { SearchForm } from "@/components/common/searchForm";
import { ProductSortSelect } from "@/components/products/productSort";
import { ProductsResults } from "@/components/products/productsResults";
import { ProductsGridSkeleton } from "@/components/products/productsGridSkeleton";
import { CatalogResults } from "@/components/products/catalogResults";
import { ProductsProvider } from "@/contexts/ProductsProvider";
import type { Category } from "@/types/category.type";

export function Catalog({
  categories,
  category,
  title,
  description,
  page,
  sort,
  query,
}: {
  categories: Category[];
  category?: string;
  title: string;
  description: string;
  page: number;
  sort?: string;
  query: string;
}) {
  return (
    <ProductsProvider>
      <div>
        <header className="border-b bg-muted py-10 md:py-16">
          <div className="mx-auto w-[92%] max-w-[1370px]">
            <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-widest mb-3 text-muted-foreground">
              {category ? "The category edit" : "The store catalog"}
            </p>
            <h1 className="text-4xl font-semibold tracking-tighter [overflow-wrap:anywhere] md:text-6xl">
              {title}
            </h1>
            <p className="mt-4 max-w-lg text-muted-foreground">{description}</p>
          </div>
        </header>
        <div className="mx-auto w-[92%] max-w-[1370px] pt-6 pb-16">
          <nav
            className="flex flex-wrap gap-2 border-b pb-5"
            aria-label="Shop by category"
          >
            <Link
              className={buttonVariants({
                variant: category ? "outline" : "default",
                className: "min-h-10",
              })}
              href="/products"
              aria-current={category ? undefined : "page"}
            >
              All products
            </Link>
            {categories.map((item) => (
              <Link
                className={buttonVariants({
                  variant: item.slug === category ? "default" : "outline",
                  className:
                    "min-h-10 h-auto whitespace-normal [overflow-wrap:anywhere] max-w-full",
                })}
                key={item.id}
                href={`/categories/${item.slug}`}
                aria-current={item.slug === category ? "page" : undefined}
              >
                {item.name}
              </Link>
            ))}
          </nav>
          <div
            id="catalog-search"
            className="flex scroll-mt-20 flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
          >
            <Suspense
              fallback={<div className="h-11 w-full bg-muted sm:max-w-sm" />}
            >
              <SearchForm />
            </Suspense>
            {sort !== undefined && (
              <div className="flex items-center gap-2 text-sm">
                <span className="whitespace-nowrap">Sort by</span>
                <Suspense fallback={<div className="h-9 w-40 bg-muted" />}>
                  <ProductSortSelect value={sort} className="min-w-38" />
                </Suspense>
              </div>
            )}
          </div>
          <CatalogResults>
            <Suspense
              key={`${category ?? "all"}-${page}-${sort}-${query}`}
              fallback={<ProductsGridSkeleton />}
            >
              <ProductsResults
                page={page}
                sort={sort}
                q={query}
                category={category}
              />
            </Suspense>
          </CatalogResults>
        </div>
      </div>
    </ProductsProvider>
  );
}
