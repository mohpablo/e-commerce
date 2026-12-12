"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { useProducts } from "@/contexts/productsContext";

type Props = {
  className?: string;
};

export function SearchForm({ className }: Props) {
  const { isPending, navigate } = useProducts();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const urlQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(urlQuery);
  const [previousUrl, setPreviousUrl] = useState({ pathname, query: urlQuery });
  const [submittedSearch, setSubmittedSearch] = useState<{
    pathname: string;
    query: string;
  } | null>(null);

  // Preserve newer typing when an earlier search finishes; follow history changes.
  if (previousUrl.pathname !== pathname || previousUrl.query !== urlQuery) {
    setPreviousUrl({ pathname, query: urlQuery });
    if (
      submittedSearch?.pathname !== pathname ||
      submittedSearch.query !== urlQuery
    ) {
      setQuery(urlQuery);
    }
    setSubmittedSearch(null);
  }

  useEffect(() => {
    const term = query.trim();
    if (isPending || term === urlQuery) return;

    timeoutRef.current = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      const targetPath =
        pathname === "/products" || pathname.startsWith("/categories/")
          ? pathname
          : "/products";
      if (term) params.set("q", term);
      else params.delete("q");
      params.delete("page");
      setSubmittedSearch({ pathname: targetPath, query: term });
      const search = params.toString();
      navigate(`${targetPath}${search ? `?${search}` : ""}`, { replace: true });
    }, 300);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [query, isPending, urlQuery, pathname, searchParams, navigate]);

  const onSubmit = (term: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    const trimmed = term.trim();
    if (isPending || (trimmed === urlQuery && !searchParams.has("page"))) return;
    const params = new URLSearchParams(searchParams.toString());
    const targetPath =
      pathname === "/products" || pathname.startsWith("/categories/")
        ? pathname
        : "/products";
    if (trimmed) params.set("q", trimmed);
    else params.delete("q");
    params.delete("page");
    setSubmittedSearch(trimmed === urlQuery ? null : { pathname: targetPath, query: trimmed });
    const search = params.toString();
    navigate(`${targetPath}${search ? `?${search}` : ""}`, { replace: true });
  };
  return (
    <form
      role="search"
      aria-busy={isPending}
      className={cn("w-full sm:max-w-sm", className)}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(query);
      }}
    >
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          ref={inputRef}
          type="text"
          enterKeyHint="search"
          aria-label="Search products"
          placeholder="Search products"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-11 rounded-xl bg-background pl-11 pr-11 dark:bg-background"
        />
        {query && (
          <Button
            type="button"
            aria-label="Clear search"
            variant="ghost"
            size="icon-lg"
            className="absolute right-1 top-1/2 z-10 -translate-y-1/2 text-muted-foreground"
            onClick={() => {
              setQuery("");
              onSubmit("");
              inputRef.current?.focus();
            }}
          >
            <X aria-hidden="true" className="size-4" />
          </Button>
        )}
      </div>
    </form>
  );
}
