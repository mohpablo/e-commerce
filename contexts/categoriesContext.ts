"use client";

import { createContext, useContext } from "react";

type CategoriesContextType = {
  isPending: boolean;
  feedback: string | null;
  setFeedback: (message: string | null) => void;
  navigate: (href: string, options?: { replace?: boolean; scroll?: boolean }) => void;
};

export const CategoriesContext = createContext<CategoriesContextType | null>(null);

export function useCategories() {
  const context = useContext(CategoriesContext);

  if (!context) {
    throw new Error("useCategories must be used within CategoriesProvider");
  }

  return context;
}
