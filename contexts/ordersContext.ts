"use client";

import { createContext, useContext } from "react";

type OrdersContextType = {
  isPending: boolean;
  feedback: string | null;
  setFeedback: (message: string | null) => void;
  navigate: (href: string, options?: { replace?: boolean; scroll?: boolean }) => void;
};

export const OrdersContext = createContext<OrdersContextType | null>(null);

export function useOrders() {
  const context = useContext(OrdersContext);

  if (!context) {
    throw new Error("useOrders must be used within OrdersProvider");
  }

  return context;
}
