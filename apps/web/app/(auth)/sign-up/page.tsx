import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import type { Metadata } from "next";
import { SignUpForm } from "@/features/auth/sign-up-form";
import {
  buildAuthHref,
  getPostAuthRedirect,
  SIGN_IN_PATH,
} from "@/lib/auth-routes";
import { redirectIfSignedIn } from "@/server/session";

export const metadata: Metadata = { title: "Create account" };

export default async function SignUpPage({
  searchParams,
}: PageProps<"/sign-up">) {
  const { next } = await searchParams;
  await redirectIfSignedIn(next);

  return (
    <>
      <CardHeader>
        <CardTitle>
          <h1 className="type-heading-lg">Create your account</h1>
        </CardTitle>
        <CardDescription>
          Track your progress across sheets and roadmaps.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <SignUpForm
          next={getPostAuthRedirect(next)}
          signInHref={buildAuthHref(SIGN_IN_PATH, next)}
        />
      </CardContent>
    </>
  );
}
