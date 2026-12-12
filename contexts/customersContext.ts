"use client";

import { createContext, useContext } from "react";

type CustomersContextType = {
  isPending: boolean;
  feedback: string | null;
  setFeedback: (message: string | null) => void;
  navigate: (href: string, options?: { replace?: boolean; scroll?: boolean }) => void;
};

export const CustomersContext = createContext<CustomersContextType | null>(null);

export function useCustomers() {
  const context = useContext(CustomersContext);

  if (!context) {
    throw new Error("useCustomers must be used within CustomersProvider");
  }

  return context;
}
