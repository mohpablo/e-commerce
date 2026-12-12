"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { logoutAction } from "@/app/actions/auth.action";
import { getFirstError } from "@/helpers/errors";

export function useLogout() {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function signOut() {
    if (pending) return;
    setError(undefined);
    setPending(true);
    try {
      const result = await logoutAction();
      if (!result.success) {
        setError(
          getFirstError(result.errors) ??
            "Unable to sign out. Please try again.",
        );
        return;
      }
      router.refresh();
    } catch {
      setError("Unable to sign out. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return { signOut, error, pending };
}
