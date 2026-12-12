"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectItem,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useProducts } from "@/contexts/productsContext";
import {
  defaultInventoryQuery,
  inventoryHref,
  inventorySortOptions,
  inventoryStatusOptions,
  inventoryStockOptions,
  parseInventoryQuery,
  type InventoryQuery,
} from "./inventoryQuery";

type ProductsFiltersProps = {
  categories: { id: string; name: string }[];
  query: InventoryQuery;
};

export function ProductsFilters({ categories, query }: ProductsFiltersProps) {
  const { isPending, navigate } = useProducts();
  const [draft, setDraft] = useState(query.q);
  const [previousSearch, setPreviousSearch] = useState(query.q);

  // When history or a submitted search changes the URL, restore the applied term.
  if (previousSearch !== query.q) {
    setPreviousSearch(query.q);
    setDraft(query.q);
  }

  const defaultHref = inventoryHref(defaultInventoryQuery);
  const appliedFiltersHref = inventoryHref({ ...query, page: 1 });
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
            if (!isPending && q !== query.q) navigate(inventoryHref({ ...query, q, page: 1 }));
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
              readOnly={isPending}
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
        {fields.map(({ key, label, options }) => (
          <div key={key} className="min-w-0 space-y-2">
            <Label htmlFor={key}>{label}</Label>
            <Select<string>
              items={[...options]}
              disabled={isPending}
              value={query[key]}
              onValueChange={(value) => {
                if (value === null) return;
                const next = parseInventoryQuery({ ...query, [key]: value, page: undefined });
                const href = inventoryHref(next);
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
