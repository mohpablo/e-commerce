"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCustomers } from "@/contexts/customersContext";
import { customersConfig, customersHref } from "./customersQuery";
import type { AdminCustomersQuery } from "@/types/user.types";

export function CustomersFilters({
  query,
}: {
  query: AdminCustomersQuery;
}) {
  const config = customersConfig;
  const { isPending, navigate } = useCustomers();
  const [draft, setDraft] = useState(query.q);
  const [previousSearch, setPreviousSearch] = useState(query.q);
  const [submittedSearch, setSubmittedSearch] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (previousSearch !== query.q) {
    setPreviousSearch(query.q);
    if (submittedSearch !== query.q) setDraft(query.q);
    setSubmittedSearch(null);
  }

  useEffect(() => {
    const q = draft.trim();
    if (isPending || q === query.q) return;
    timer.current = setTimeout(() => {
      setSubmittedSearch(q);
      navigate(customersHref({ ...query, q, page: 1 }), {
        replace: true,
      });
    }, 300);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [draft, isPending, navigate, query]);

  const defaultQuery = {
    page: 1,
    q: "",
    status: "",
    sort: config.sorts[0].value,
  };
  const isFiltered =
    draft !== "" ||
    query.q !== "" ||
    query.status !== "" ||
    query.sort !== defaultQuery.sort;
  function change(field: "sort" | "status", value: string | null) {
    if (value === null || isPending || value === query[field]) return;
    navigate(customersHref({ ...query, [field]: value, page: 1 }));
  }

  return (
    <div className="space-y-4 rounded-xl border bg-card p-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <form
          role="search"
          aria-label={config.title}
          className="flex min-w-0 flex-1 gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (timer.current) clearTimeout(timer.current);
            const q = draft.trim();
            setDraft(q);
            if (!isPending && q !== query.q) {
              setSubmittedSearch(q);
              navigate(customersHref({ ...query, q, page: 1 }), {
                replace: true,
              });
            }
          }}
        >
          <div className="relative min-w-0 flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              aria-label={config.searchLabel}
              placeholder={config.searchLabel}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              className="pl-9"
            />
          </div>
          <Button
            type="submit"
            disabled={isPending || draft.trim() === query.q}
          >
            Search
          </Button>
        </form>
        <Button
          type="button"
          variant="outline"
          disabled={!isFiltered || isPending}
          onClick={() => {
            setDraft("");
            if (
              customersHref({ ...query, page: 1 }) !==
              customersHref(defaultQuery)
            )
              navigate(customersHref(defaultQuery));
          }}
        >
          <RotateCcw /> Reset filters
        </Button>
      </div>
      <fieldset disabled={isPending} className="grid gap-3 sm:grid-cols-2">
        {config.statuses.length > 0 && (
          <div className="space-y-2">
            <Label htmlFor={`customers-status`}>
              Email verification
            </Label>
            <Select<string>
              items={[...config.statuses]}
              disabled={isPending}
              value={query.status}
              onValueChange={(value) => change("status", value)}
            >
              <SelectTrigger id={`customers-status`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {config.statuses.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor={`customers-sort`}>Sort by</Label>
          <Select<string>
            items={[...config.sorts]}
            disabled={isPending}
            value={query.sort}
            onValueChange={(value) => change("sort", value)}
          >
            <SelectTrigger id={`customers-sort`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {config.sorts.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </fieldset>
    </div>
  );
}
