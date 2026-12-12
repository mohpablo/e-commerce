import Link from "next/link";
import { Suspense } from "react";

import { SearchForm } from "@/components/common/searchForm";
import { ProductSortSelect } from "@/components/products/productSort";
import { ProductsResults } from "@/components/products/productsResults";
import { ProductsGridSkeleton } from "@/components/products/productsGridSkeleton";
import type { Category } from "@/types/category.type";

export function Catalog({
  categories, category, title, description, page, sort, query,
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
    <div className="studio-catalog">
      <header className="studio-catalog-head">
        <div className="studio-wrap">
          <p className="studio-mono studio-eyebrow"><span /> {category ? "The category edit" : "The store catalog"}</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </header>
      <div className="studio-wrap studio-catalog-body">
        <nav className="studio-category-nav" aria-label="Shop by category">
          <Link href="/products" aria-current={category ? undefined : "page"}>All products</Link>
          {categories.map((item) => (
            <Link key={item.id} href={`/categories/${item.slug}`} aria-current={item.slug === category ? "page" : undefined}>
              {item.name}
            </Link>
          ))}
        </nav>
        <div id="catalog-search" className="studio-catalog-toolbar">
          <Suspense fallback={<div className="h-11 w-full bg-muted sm:max-w-sm" />}>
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
        <section aria-label="Product results" className="min-w-0">
          <Suspense key={`${category ?? "all"}-${page}-${sort}-${query}`} fallback={<ProductsGridSkeleton />}>
            <ProductsResults page={page} sort={sort} q={query} category={category} />
          </Suspense>
        </section>
      </div>
    </div>
  );
}
