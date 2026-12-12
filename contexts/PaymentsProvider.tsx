"use client";

import { type ReactNode, useCallback, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PaymentsContext } from "./paymentsContext";

export function PaymentsProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);

  const navigate = useCallback((href: string, options?: { replace?: boolean; scroll?: boolean }) => {
    startTransition(() => {
      if (options?.replace) router.replace(href, { scroll: options?.scroll ?? false });
      else router.push(href, { scroll: options?.scroll ?? false });
    });
  }, [router]);

  return (
    <PaymentsContext.Provider value={{ isPending, navigate, feedback, setFeedback }}>
      {children}
    </PaymentsContext.Provider>
  );
}
