"use client";

import { useState } from "react";
import { signInWithGoogleAction } from "@/app/actions/auth.action";
import { getFirstError } from "@/helpers/errors";

const fallback = "Unable to sign in with Google. Please try again.";

export function useGoogleSignIn() {
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function signIn() {
    if (pending) return;
    setError(undefined);
    setPending(true);
    try {
      const result = await signInWithGoogleAction();
      setError(getFirstError(result.errors) ?? fallback);
    } catch {
      setError(fallback);
    } finally {
      setPending(false);
    }
  }

  return { signIn, error, pending };
}
