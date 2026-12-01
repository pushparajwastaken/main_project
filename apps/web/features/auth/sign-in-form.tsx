"use client";

import { Button } from "@repo/ui/components/button";
import Link from "next/link";
import { useActionState } from "react";
import type { SignInInput } from "../../lib/validation/auth";
import { signInAction, type AuthFormState } from "../../server/auth-actions";
import { FormError } from "./form-error";
import { FormField } from "./form-field";

const initialState: AuthFormState<SignInInput> = {};

export function SignInForm({
  next,
  signUpHref,
}: {
  next: string;
  signUpHref: string;
}) {
  const [state, formAction, pending] = useActionState(
    signInAction,
    initialState,
  );

  return (
    <form action={formAction} noValidate className="grid gap-4">
      <input type="hidden" name="next" value={next} />
      <FormError message={state.formError} />
      <FormField
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      <FormField
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        required
        error={state.fieldErrors?.password}
      />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>
      <p className="text-center type-body-sm text-muted-foreground">
        New to PlacedIn?{" "}
        <Link
          href={signUpHref}
          className="text-foreground underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
