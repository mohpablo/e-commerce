"use client";

import { type ReactNode, useCallback, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CategoriesContext } from "./categoriesContext";

export function CategoriesProvider({ children }: { children: ReactNode }) {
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
    <CategoriesContext.Provider value={{ isPending, navigate, feedback, setFeedback }}>
      {children}
    </CategoriesContext.Provider>
  );
}
