import Image from "next/image";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSession } from "@/server/session";

/** Shared frame for the log-in and sign-up pages. */
export function AuthPage({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <Card className="mx-auto max-w-sm">
      <CardHeader>
        <Image src="/brand/cscc-logo.png" alt="CSCC club logo" width={64} height={67} className="mb-2" />
        <CardTitle className="text-2xl font-extrabold tracking-tight">
          <h1>{title}</h1>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {/* The form reads ?next=… from the URL, which needs a Suspense boundary. */}
        <Suspense fallback={<div className="h-72 animate-pulse rounded-lg bg-muted" />}>
          <RedirectIfLoggedIn />
          {children}
        </Suspense>
      </CardContent>
    </Card>
  );
}

/** Someone already logged in has nothing to do here: send them home. */
async function RedirectIfLoggedIn() {
  if (await getSession()) redirect("/");
  return null;
}
