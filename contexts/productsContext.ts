"use client";

import { createContext, useContext } from "react";

type ProductsContextType = {
  isPending: boolean;
  feedback: string | null;
  setFeedback: (message: string | null) => void;
  navigate: (href: string, options?: { replace?: boolean; scroll?: boolean }) => void;
};

export const ProductsContext = createContext<ProductsContextType | null>(null);

export function useProducts() {
  const context = useContext(ProductsContext);

  if (!context) {
    throw new Error("useProducts must be used within ProductsProvider");
  }

  return context;
}
