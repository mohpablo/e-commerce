
import Link from "next/link";
import { Plus, RotateCcw, Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button";


type CategoryOption = {
  id: string;
  name: string;
};

type ProductsFiltersProps = {
  categories: CategoryOption[];
  searchParams: {
    q: string;
    categoryId: string;
    stock: string;
    status: string;
    sort: string;
  };
};

export function ProductsFilters({
  categories,
  searchParams,
}: ProductsFiltersProps) {
  return (
    <form
      method="GET"
      className="space-y-4 rounded-xl border bg-card p-4"
    >
      {/* Search */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            name="q"
            placeholder="Search by product name or slug..."
            defaultValue={searchParams.q}
            className="pl-9"
          />
        </div>

        <div className="flex gap-2">
          <Button type="submit">
            Search
          </Button>

          <Link
            href="/admin/products"
            className={buttonVariants({
              variant: "outline",
            })}
          >
            <RotateCcw />
            Reset
          </Link>

          <Link
            href="/admin/products/new"
            className={buttonVariants()}
          >
            <Plus />
            Add product
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2">
          <label
            htmlFor="categoryId"
            className="text-sm font-medium"
          >
            Category
          </label>

          <select
            id="categoryId"
            name="categoryId"
            defaultValue={searchParams.categoryId}
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <option value="">All categories</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="stock"
            className="text-sm font-medium"
          >
            Stock
          </label>

          <select
            id="stock"
            name="stock"
            defaultValue={searchParams.stock}
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <option value="">All stock</option>
            <option value="in-stock">In stock</option>
            <option value="low">Low stock</option>
            <option value="out">Out of stock</option>
          </select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="status"
            className="text-sm font-medium"
          >
            Status
          </label>

          <select
            id="status"
            name="status"
            defaultValue={searchParams.status}
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <option value="active">Active</option>
            <option value="archived">Archived</option>
            <option value="all">All products</option>
          </select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="sort"
            className="text-sm font-medium"
          >
            Sort by
          </label>

          <select
            id="sort"
            name="sort"
            defaultValue={searchParams.sort}
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="price-asc">Price: Low to high</option>
            <option value="price-desc">Price: High to low</option>
            <option value="stock-asc">Stock: Low to high</option>
            <option value="stock-desc">Stock: High to low</option>
          </select>
        </div>
      </div>
    </form>
  );
}
