"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { LoaderCircle, Plus, RotateCcw, Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { buttonVariants } from "@/components/ui/button";
import { useProducts } from "@/contexts/productsContext";

type CategoryOption = {
  id: string;
  name: string;
};

type FiltersState = {
  q: string;
  categoryId: string;
  stock: string;
  status: string;
  sort: string;
};

type ProductsFiltersProps = {
  categories: CategoryOption[];
  searchParams: FiltersState;
};

type FilterKey = Exclude<keyof FiltersState, "q">;

export function ProductsFilters({
  categories,
  searchParams,
}: ProductsFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isPending, startNavigation } = useProducts();

  const [q, setQ] = useState(searchParams.q);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
    };
  }, []);

  function clearPendingSearch() {
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
      searchTimeout.current = null;
    }
  }

  function updateUrl(updatedFilters: FiltersState) {
    const params = new URLSearchParams();

    Object.entries(updatedFilters).forEach(([key, value]) => {
      if (value.trim()) {
        params.set(key, value);
      }
    });

    params.delete("page");

    const queryString = params.toString();

    startNavigation(() => {
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    });
  }

  function handleSearchChange(value: string) {
    setQ(value);
    clearPendingSearch();

    searchTimeout.current = setTimeout(() => {
      searchTimeout.current = null;
      updateUrl({ ...searchParams, q: value });
    }, 350);
  }

  function handleFilterChange(key: FilterKey, value: string) {
    clearPendingSearch();
    updateUrl({ ...searchParams, q, [key]: value });
  }

  function handleReset() {
    clearPendingSearch();
    setQ("");
    startNavigation(() => {
      router.replace(pathname, { scroll: false });
    });
  }

  return (
    <div className="space-y-4 rounded-xl border bg-card p-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            value={q}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder="Search products..."
            className="pl-9 pr-10"
          />

          {isPending && (
            <LoaderCircle className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
          )}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleReset}
            className={buttonVariants({ variant: "outline" })}
          >
            <RotateCcw />
            Reset
          </button>

          <Link href="/admin/products/new" className={buttonVariants()}>
            <Plus />
            Add product
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2">
          <label htmlFor="categoryId" className="text-sm font-medium">
            Category
          </label>

          <select
            id="categoryId"
            value={searchParams.categoryId}
            onChange={(event) =>
              handleFilterChange("categoryId", event.target.value)
            }
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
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
          <label htmlFor="stock" className="text-sm font-medium">
            Stock
          </label>

          <select
            id="stock"
            value={searchParams.stock}
            onChange={(event) =>
              handleFilterChange("stock", event.target.value)
            }
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">All stock</option>
            <option value="in-stock">In stock</option>
            <option value="low">Low stock</option>
            <option value="out">Out of stock</option>
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="status" className="text-sm font-medium">
            Status
          </label>

          <select
            id="status"
            value={searchParams.status}
            onChange={(event) =>
              handleFilterChange("status", event.target.value)
            }
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="active">Active</option>
            <option value="archived">Archived</option>
            <option value="all">All products</option>
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="sort" className="text-sm font-medium">
            Sort by
          </label>

          <select
            id="sort"
            value={searchParams.sort}
            onChange={(event) => handleFilterChange("sort", event.target.value)}
            className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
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
    </div>
  );
}
