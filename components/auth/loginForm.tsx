"use client";

import { useActionState } from "react";
import { GoogleSignIn } from "./googleSignIn";
import Link from "next/link";

import { loginAction } from "@/app/actions/auth.action";
import { PasswordEyeInput } from "@/components/auth/passwordEyeInput";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, {});

  return (
    <Card className="w-full max-w-md shadow-sm [--card-spacing:--spacing(6)]">
      <CardHeader className="text-left">
        <div className="space-y-1">
          <CardTitle>
            <h1 className="text-3xl font-semibold tracking-tighter">Welcome back</h1>
          </CardTitle>

          <CardDescription>
            Enter your email and password to sign in to your account.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <GoogleSignIn disabled={isPending} />
        <form action={formAction} className="space-y-5">
          {/* Email */}
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>

            <Input
              className="h-11"
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              disabled={isPending}
              aria-invalid={!!state?.errors?.email}
              aria-describedby={state?.errors?.email ? "email-error" : undefined}
            />

            {state?.errors?.email?.[0] && (
              <FieldError id="email-error">{state.errors.email[0]}</FieldError>
            )}
          </Field>

          {/* Password */}
          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>

            <PasswordEyeInput
              id="password"
              name="password"
              placeholder="••••••••"
              autoComplete="current-password"
              disabled={isPending}
              aria-invalid={!!state?.errors?.password}
              aria-describedby={state?.errors?.password ? "password-error" : undefined}
            />

            {state?.errors?.password?.[0] && (
              <FieldError id="password-error">{state.errors.password[0]}</FieldError>
            )}
          </Field>

          {/* General error */}
          {state?.errors?._form?.[0] && (
            <div
              role="alert"
              className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
            >
              {state.errors._form[0]}
            </div>
          )}

          {/* Submit */}
          <Button type="submit" aria-busy={isPending} className="h-11 w-full" disabled={isPending}>
            {isPending ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <div className="mt-6 border-t pt-6">
          <p className="text-muted-foreground text-center text-sm">
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="text-foreground font-medium underline underline-offset-4 hover:no-underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
