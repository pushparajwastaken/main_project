import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import type { Metadata } from "next";
import { SignInForm } from "@/features/auth/sign-in-form";
import {
  buildAuthHref,
  getPostAuthRedirect,
  SIGN_UP_PATH,
} from "@/lib/auth-routes";
import { redirectIfSignedIn } from "@/server/session";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: PageProps<"/sign-in">) {
  const { next } = await searchParams;
  await redirectIfSignedIn(next);

  return (
    <>
      <CardHeader>
        <CardTitle>
          <h1 className="type-heading-lg">Sign in</h1>
        </CardTitle>
        <CardDescription>Welcome back to PlacedIn.</CardDescription>
      </CardHeader>
      <CardContent>
        <SignInForm
          next={getPostAuthRedirect(next)}
          signUpHref={buildAuthHref(SIGN_UP_PATH, next)}
        />
      </CardContent>
    </>
  );
}
