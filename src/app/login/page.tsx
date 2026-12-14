import type { Metadata } from "next";
import { LogInForm } from "@/components/auth/auth-forms";
import { AuthPage } from "@/components/auth/auth-page";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default function LogInPage() {
  return (
    <AuthPage title="Log in" description="Welcome back to IdeaHub.">
      <LogInForm />
    </AuthPage>
  );
}
