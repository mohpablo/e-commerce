"use client";

import { type ReactNode, useCallback, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CustomersContext } from "./customersContext";

export function CustomersProvider({ children }: { children: ReactNode }) {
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
    <CustomersContext.Provider value={{ isPending, navigate, feedback, setFeedback }}>
      {children}
    </CustomersContext.Provider>
  );
}
