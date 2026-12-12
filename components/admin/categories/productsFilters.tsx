"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectItem,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useRef, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCategories } from "@/contexts/categoriesContext";
import {
  defaultInventoryQuery,
  inventoryHref,
  inventorySortOptions,
  inventoryStatusOptions,
  inventoryStockOptions,
  parseInventoryQuery,
  type InventoryQuery,
} from "@/components/admin/categories/categoryInventoryQuery";

type CategoryProductsFiltersProps = {
  categories: { id: string; name: string }[];
  query: InventoryQuery;
  basePath?: string;
  fixedCategory?: boolean;
};

export function CategoryProductsFilters({ categories, query, basePath = "/admin/products", fixedCategory = false }: CategoryProductsFiltersProps) {
  const { isPending, navigate } = useCategories();
  const [draft, setDraft] = useState(query.q);
  const [previousSearch, setPreviousSearch] = useState(query.q);
  const [submittedSearch, setSubmittedSearch] = useState<string | null>(null);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep later typing when an earlier search completes; sync external URL changes.
  if (previousSearch !== query.q) {
    setPreviousSearch(query.q);
    if (submittedSearch !== query.q) setDraft(query.q);
    setSubmittedSearch(null);
  }

  useEffect(() => {
    const q = draft.trim();
    if (isPending || q === query.q) return;

    searchTimer.current = setTimeout(() => {
      setSubmittedSearch(q);
      navigate(inventoryHref({ ...query, q, page: 1 }, basePath), { replace: true });
    }, 300);

    return () => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
    };
  }, [draft, isPending, navigate, query, basePath]);

  const defaultHref = inventoryHref(fixedCategory ? { ...defaultInventoryQuery, categoryId: query.categoryId, status: "all" } : defaultInventoryQuery, basePath);
  const appliedFiltersHref = inventoryHref({ ...query, page: 1 }, basePath);
  const hasFilters = draft !== query.q || appliedFiltersHref !== defaultHref;
  const fields = [
    {
      key: "categoryId",
      label: "Category",
      options: [
        { value: "", label: "All categories" },
        ...categories.map(({ id, name }) => ({ value: id, label: name })),
      ],
    },
    {
      key: "stock",
      label: "Stock",
      options: [{ value: "", label: "All stock" }, ...inventoryStockOptions],
    },
    { key: "status", label: "Status", options: inventoryStatusOptions },
    { key: "sort", label: "Sort by", options: inventorySortOptions },
  ] as const;

  return (
    <div className="space-y-4 rounded-xl border bg-card p-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <form
          role="search"
          aria-label="Inventory"
          className="flex min-w-0 flex-1 items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const q = draft.trim();
            setDraft(q);
            if (searchTimer.current) clearTimeout(searchTimer.current);
            if (!isPending && q !== query.q) {
              setSubmittedSearch(q);
              navigate(inventoryHref({ ...query, q, page: 1 }, basePath), { replace: true });
            }
          }}
        >
          <div className="relative min-w-0 flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              aria-label="Search inventory"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Search products..."
              className="pl-9"
            />
          </div>
          <Button type="submit" disabled={isPending || draft.trim() === query.q}>
            Search
          </Button>
        </form>

        <Button
          type="button"
          variant="outline"
          disabled={!hasFilters || isPending}
          onClick={() => {
            setDraft("");
            if (appliedFiltersHref !== defaultHref) navigate(defaultHref);
          }}
        >
          <RotateCcw />
          Reset filters
        </Button>
      </div>

      <fieldset
        aria-label="Inventory filters"
        disabled={isPending}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {fields.filter(({ key }) => !fixedCategory || key !== "categoryId").map(({ key, label, options }) => (
          <div key={key} className="min-w-0 space-y-2">
            <Label htmlFor={key}>{label}</Label>
            <Select<string>
              items={[...options]}
              disabled={isPending}
              value={query[key]}
              onValueChange={(value) => {
                if (value === null) return;
                const next = parseInventoryQuery({ ...query, [key]: value, page: undefined });
                const href = inventoryHref(next, basePath);
                if (href !== appliedFiltersHref) navigate(href);
              }}
            >
              <SelectTrigger className="w-full" id={key}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {options.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}
      </fieldset>
    </div>
  );
}
