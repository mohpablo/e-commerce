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
import { useProducts } from "@/contexts/productsContext";
import {
  adminTableConfigs,
  adminTableHref,
  type AdminTableKind,
} from "./adminTableQuery";
import type { AdminTableQuery } from "@/types/adminTable.type";

export function AdminTableControls({
  kind,
  query,
}: {
  kind: AdminTableKind;
  query: AdminTableQuery;
}) {
  const config = adminTableConfigs[kind];
  const { isPending, navigate } = useProducts();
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
      navigate(adminTableHref(kind, { ...query, q, page: 1 }), {
        replace: true,
      });
    }, 300);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [draft, isPending, kind, navigate, query]);

  const defaultQuery = {
    page: 1,
    q: "",
    status: "",
    sort: config.sorts[0].value,
    customerId: "",
    orderId: "",
  };
  const isFiltered =
    draft !== "" ||
    query.q !== "" ||
    query.status !== "" ||
    query.sort !== defaultQuery.sort ||
    query.customerId !== "" ||
    query.orderId !== "";
  function change(field: "sort" | "status", value: string | null) {
    if (value === null || isPending || value === query[field]) return;
    navigate(adminTableHref(kind, { ...query, [field]: value, page: 1 }));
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
              navigate(adminTableHref(kind, { ...query, q, page: 1 }), {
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
              adminTableHref(kind, { ...query, page: 1 }) !==
              adminTableHref(kind, defaultQuery)
            )
              navigate(adminTableHref(kind, defaultQuery));
          }}
        >
          <RotateCcw /> Reset filters
        </Button>
      </div>
      {(query.customerId || query.orderId) && (
        <p className="text-sm text-muted-foreground">
          {query.customerId
            ? "Filtered to the selected customer."
            : "Filtered to the selected order."}
        </p>
      )}
      <fieldset disabled={isPending} className="grid gap-3 sm:grid-cols-2">
        {config.statuses.length > 0 && (
          <div className="space-y-2">
            <Label htmlFor={`${kind}-status`}>
              {kind === "customers" ? "Email verification" : "Status"}
            </Label>
            <Select<string>
              items={[...config.statuses]}
              disabled={isPending}
              value={query.status}
              onValueChange={(value) => change("status", value)}
            >
              <SelectTrigger id={`${kind}-status`} className="w-full">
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
          <Label htmlFor={`${kind}-sort`}>Sort by</Label>
          <Select<string>
            items={[...config.sorts]}
            disabled={isPending}
            value={query.sort}
            onValueChange={(value) => change("sort", value)}
          >
            <SelectTrigger id={`${kind}-sort`} className="w-full">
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
