"use client";

import { createContext, useContext } from "react";

type PaymentsContextType = {
  isPending: boolean;
  feedback: string | null;
  setFeedback: (message: string | null) => void;
  navigate: (href: string, options?: { replace?: boolean; scroll?: boolean }) => void;
};

export const PaymentsContext = createContext<PaymentsContextType | null>(null);

export function usePayments() {
  const context = useContext(PaymentsContext);

  if (!context) {
    throw new Error("usePayments must be used within PaymentsProvider");
  }

  return context;
}
