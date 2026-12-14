"use client";

// Sign-up and log-in forms. They run in the browser ("use client") and call
// Better Auth's endpoints through authClient. The server re-checks everything:
// these checks in the browser only give faster, friendlier error messages.

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { OFFLINE_MESSAGE } from "@/lib/network";

/** Only allow redirects inside our own site (blocks "?next=https://evil.com"). */
function safeNext(next: string | null): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

function useAfterLogin() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  return () => {
    router.push(next);
    router.refresh(); // re-render server parts (header) with the new session
  };
}

export function SignUpForm() {
  const afterLogin = useAfterLogin();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const username = String(form.get("username")).trim();
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));

    if (!navigator.onLine) return setError(OFFLINE_MESSAGE);
    setPending(true);
    setError(null);
    const { error } = await authClient.signUp.email({
      username,
      email,
      password,
      name: username, // the display name starts as the username; editable in the profile
    });
    setPending(false);

    if (error) setError(error.message ?? "Sign-up failed. Please try again.");
    else afterLogin();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Username" name="username" autoComplete="username" required minLength={3} maxLength={30}
        pattern="[a-zA-Z0-9_.]+" title="3–30 characters: letters, digits, _ or ." />
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field label="Password" name="password" type="password" autoComplete="new-password" required minLength={8}
        maxLength={128} hint="At least 8 characters." />
      <FormError message={error} />
      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending ? "Creating your account…" : "Create account"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Already a member? <Link href="/login" className="text-primary underline underline-offset-2 hover:no-underline">Log in</Link>
      </p>
    </form>
  );
}

export function LogInForm() {
  const afterLogin = useAfterLogin();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const login = String(form.get("login")).trim();
    const password = String(form.get("password"));

    if (!navigator.onLine) return setError(OFFLINE_MESSAGE);
    setPending(true);
    setError(null);
    // One field for both: an "@" means it's an email, otherwise a username.
    const { error } = login.includes("@")
      ? await authClient.signIn.email({ email: login, password })
      : await authClient.signIn.username({ username: login, password });
    setPending(false);

    // Same message for "unknown user" and "wrong password", so attackers
    // can't use this form to find out which accounts exist.
    if (error) setError(error.status === 429 ? "Too many attempts. Wait a minute and try again." : "Wrong email/username or password.");
    else afterLogin();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Email or username" name="login" autoComplete="username" required />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required />
      <FormError message={error} />
      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending ? "Logging in…" : "Log in"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        New here? <Link href="/signup" className="text-primary underline underline-offset-2 hover:no-underline">Create an account</Link>
      </p>
    </form>
  );
}

function Field({ label, name, hint, ...inputProps }: { label: string; name: string; hint?: string } & React.ComponentProps<"input">) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} {...inputProps} />
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
      {message}
    </p>
  );
}
