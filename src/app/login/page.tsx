import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Sign In — Task Mate",
  description: "Sign in to your Task Mate student workspace.",
};

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

async function LoginFormWithParams({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;
  return <AuthForm mode="login" initialError={error} />;
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense fallback={<AuthForm mode="login" />}>
      <LoginFormWithParams searchParams={searchParams} />
    </Suspense>
  );
}
