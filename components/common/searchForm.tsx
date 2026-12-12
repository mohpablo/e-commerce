"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";

type Props = {
  className?: string;
};

export function SearchForm({ className }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isPending, startTransition] = useTransition();
  const urlQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(urlQuery);

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    [],
  );

  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  if (prevUrlQuery !== urlQuery) {
    setPrevUrlQuery(urlQuery);
    setQuery(urlQuery);
  }

  const handleSearch = (term: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const targetPath =
      pathname === "/products" || pathname.startsWith("/categories/") ? pathname : "/products";

    if (term.trim()) {
      params.set("q", term.trim());
    } else {
      params.delete("q");
    }

    params.delete("page");

    startTransition(() => {
      router.replace(`${targetPath}?${params.toString()}`, { scroll: false });
    });
  };

  const onChange = (value: string) => {
    setQuery(value);

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      handleSearch(value);
    }, 300);
  };

  const onSubmit = (term: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    handleSearch(term);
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
          onChange={(event) => onChange(event.target.value)}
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
