"use server";

import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getPostAuthRedirect, SIGN_IN_PATH } from "../lib/auth-routes";
import {
  firstFieldErrors,
  signInSchema,
  signUpSchema,
  type FieldErrors,
  type SignInInput,
  type SignUpInput,
} from "../lib/validation/auth";
import { auth } from "./auth";
import { getAuthErrorMessage } from "./auth-errors";

/** State returned to the auth forms. Passwords are never echoed back. */
export type AuthFormState<T> = {
  formError?: string;
  fieldErrors?: FieldErrors<T>;
  values?: { name?: string; email?: string };
};

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function signInAction(
  _prev: AuthFormState<SignInInput>,
  formData: FormData,
): Promise<AuthFormState<SignInInput>> {
  const values = { email: text(formData, "email") };
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { fieldErrors: firstFieldErrors(parsed.error), values };
  }

  try {
    await auth.api.signInEmail({
      body: { email: parsed.data.email, password: parsed.data.password },
      headers: await headers(),
    });
  } catch (error) {
    return { formError: getAuthErrorMessage(error), values };
  }

  // Outside try/catch: redirect() works by throwing.
  redirect(getPostAuthRedirect(formData.get("next")));
}

export async function signUpAction(
  _prev: AuthFormState<SignUpInput>,
  formData: FormData,
): Promise<AuthFormState<SignUpInput>> {
  const values = {
    name: text(formData, "name"),
    email: text(formData, "email"),
  };
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { fieldErrors: firstFieldErrors(parsed.error), values };
  }

  try {
    // Only these fields are forwarded; `role` is server-owned (input: false).
    // autoSignIn is enabled, so this also creates the session cookie.
    await auth.api.signUpEmail({
      body: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      },
      headers: await headers(),
    });
  } catch (error) {
    return { formError: getAuthErrorMessage(error), values };
  }

  redirect(getPostAuthRedirect(formData.get("next")));
}

export async function signOutAction(): Promise<void> {
  try {
    await auth.api.signOut({ headers: await headers() });
  } catch (error) {
    // Already signed out or session expired: nothing left to clear.
    console.error("[auth] sign-out failed", error);
  }
  redirect(SIGN_IN_PATH);
}
