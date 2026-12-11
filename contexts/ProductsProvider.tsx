"use client";

import { ReactNode, useCallback, useTransition } from "react";
import { ProductsContext } from "./productsContext";

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [isPending, startTransition] = useTransition();

  const startNavigation = useCallback((callback: () => void) => {
    startTransition(callback);
  }, []);

  return (
    <ProductsContext.Provider value={{ isPending, startNavigation }}>
      {children}
    </ProductsContext.Provider>
  );
}
