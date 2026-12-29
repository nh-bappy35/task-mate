import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = {
  title: "Create Account — Task Mate",
  description: "Create a free Task Mate account to manage your assignments.",
};

export default function SignupPage() {
  return <AuthForm mode="signup" />;
}
