"use client";

import { useSearchParams } from "next/navigation";
import { useProducts } from "@/contexts/productsContext";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const options = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name: A to Z" },
];

export function ProductSortSelect({
  value,
  className = "w-48",
}: {
  value: string;
  className?: string;
}) {
  const { isPending, navigate } = useProducts();
  const searchParams = useSearchParams();

  return (
    <Select
      value={value}
      disabled={isPending}
      items={options}
      onValueChange={(next) => {
        if (next === null || isPending) return;
        const params = new URLSearchParams(searchParams.toString());
        params.set("sort", next);
        params.delete("page");
        navigate(`/products?${params.toString()}`, { scroll: true });
      }}
    >
      <SelectTrigger aria-label="Sort by" className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
