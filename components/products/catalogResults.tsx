"use client";

import { LoaderCircle } from "lucide-react";
import { useProducts } from "@/contexts/productsContext";

export function CatalogResults({ children }: { children: React.ReactNode }) {
  const { isPending } = useProducts();

  return (
    <section
      aria-label="Product results"
      aria-busy={isPending}
      className="relative min-w-0"
    >
      {isPending && (
        <div
          role="status"
          className="absolute inset-0 z-10 flex justify-center bg-background/60 pt-12 backdrop-blur-[1px]"
        >
          <span className="sr-only">Updating products</span>
          <LoaderCircle
            className="size-6 text-muted-foreground motion-safe:animate-spin"
            aria-hidden="true"
          />
        </div>
      )}
      <div
        inert={isPending || undefined}
        className={isPending ? "opacity-50" : undefined}
      >
        {children}
      </div>
    </section>
  );
}
