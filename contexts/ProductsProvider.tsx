"use client";

import { type ReactNode, useCallback, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ProductsContext } from "./productsContext";

export function ProductsProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const navigate = useCallback((href: string) => {
    startTransition(() => router.push(href, { scroll: false }));
  }, [router]);

  return (
    <ProductsContext.Provider value={{ isPending, navigate }}>
      {children}
    </ProductsContext.Provider>
  );
}
