"use client";
import { useGoogleSignIn } from "@/hooks/useGoogleSignIn";
import { Button } from "@/components/ui/button";
import { FieldSeparator } from "@/components/ui/field";
export function GoogleSignIn({ disabled }: { disabled: boolean }) {
  const {
    signIn: signInWithGoogle,
    error: googleError,
    pending: googlePending,
  } = useGoogleSignIn();

  return (
    <>
      {" "}
      {/* Google OAuth */}
      <Button
        type="button"
        variant="outline"
        className="h-11 w-full"
        aria-busy={googlePending}
        onClick={signInWithGoogle}
        disabled={disabled || googlePending}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          className="size-4"
          aria-hidden="true"
        >
          <path
            fill="#4285F4"
            d="M21.35 12.23c0-.79-.07-1.55-.22-2.27H12v4.3h5.22a4.46 4.46 0 0 1-1.94 2.93v2.43h3.14c1.84-1.69 2.93-4.18 2.93-7.39Z"
          />
          <path
            fill="#34A853"
            d="M12 21.91c2.63 0 4.84-.87 6.45-2.29l-3.14-2.43c-.87.58-1.98.92-3.31.92-2.54 0-4.69-1.72-5.46-4.03H3.3v2.5A9.75 9.75 0 0 0 12 21.91Z"
          />
          <path
            fill="#FBBC05"
            d="M6.54 14.08A5.86 5.86 0 0 1 6.23 12c0-.72.12-1.42.31-2.08v-2.5H3.3A9.76 9.76 0 0 0 2.25 12c0 1.57.38 3.06 1.05 4.58l3.24-2.5Z"
          />
          <path
            fill="#EA4335"
            d="M12 5.89c1.43 0 2.72.49 3.73 1.45l2.8-2.8C16.84 2.99 14.63 2.09 12 2.09A9.75 9.75 0 0 0 3.3 7.42l3.24 2.5C7.31 7.61 9.46 5.89 12 5.89Z"
          />
        </svg>
        {googlePending ? "Connecting…" : "Continue with Google"}
      </Button>
      {googleError && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {googleError}
        </p>
      )}
      <FieldSeparator className="my-6 [&_span]:bg-card">Or continue with email</FieldSeparator>
    </>
  );
}
