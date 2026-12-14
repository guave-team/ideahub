import type { Metadata } from "next";
import { SignUpForm } from "@/components/auth/auth-forms";
import { AuthPage } from "@/components/auth/auth-page";

export const metadata: Metadata = { title: "Sign up", robots: { index: false } };

export default function SignUpPage() {
  return (
    <AuthPage title="Create your account" description="Join IdeaHub to propose ideas, vote and comment.">
      <SignUpForm />
    </AuthPage>
  );
}
