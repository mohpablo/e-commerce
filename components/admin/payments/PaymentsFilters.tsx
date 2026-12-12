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
import { usePayments } from "@/contexts/paymentsContext";
import { paymentsConfig, paymentsHref } from "./paymentsQuery";
import type { AdminPaymentsQuery } from "@/types/payment.type";

export function PaymentsFilters({
  query,
}: {
  query: AdminPaymentsQuery;
}) {
  const config = paymentsConfig;
  const { isPending, navigate } = usePayments();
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
      navigate(paymentsHref({ ...query, q, page: 1 }), {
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
    orderId: "",
    review: false,
  };
  const isFiltered =
    draft !== "" ||
    query.q !== "" ||
    query.status !== "" ||
    query.sort !== defaultQuery.sort ||
    query.orderId !== "" ||
    query.review;
  function change(field: "sort" | "status", value: string | null) {
    if (value === null || isPending || value === query[field]) return;
    navigate(paymentsHref({ ...query, [field]: value, page: 1 }));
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
              navigate(paymentsHref({ ...query, q, page: 1 }), {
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
          variant={query.review ? "secondary" : "outline"}
          aria-pressed={query.review}
          disabled={isPending}
          onClick={() => navigate(paymentsHref({ ...query, review: !query.review, page: 1 }))}
        >
          Needs review
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={!isFiltered || isPending}
          onClick={() => {
            setDraft("");
            if (
              paymentsHref({ ...query, page: 1 }) !==
              paymentsHref(defaultQuery)
            )
              navigate(paymentsHref(defaultQuery));
          }}
        >
          <RotateCcw /> Reset filters
        </Button>
      </div>
      {query.orderId && <p className="text-sm text-muted-foreground">Filtered to the selected order.</p>}
      <fieldset disabled={isPending} className="grid gap-3 sm:grid-cols-2">
        {config.statuses.length > 0 && (
          <div className="space-y-2">
            <Label htmlFor={`payments-status`}>
              Status
            </Label>
            <Select<string>
              items={[...config.statuses]}
              disabled={isPending}
              value={query.status}
              onValueChange={(value) => change("status", value)}
            >
              <SelectTrigger id={`payments-status`} className="w-full">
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
          <Label htmlFor={`payments-sort`}>Sort by</Label>
          <Select<string>
            items={[...config.sorts]}
            disabled={isPending}
            value={query.sort}
            onValueChange={(value) => change("sort", value)}
          >
            <SelectTrigger id={`payments-sort`} className="w-full">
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
