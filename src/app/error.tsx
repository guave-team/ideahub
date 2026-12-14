"use client"; // Error boundaries must be Client Components

// Shown instead of a page when something unexpected goes wrong while
// rendering it. The header and footer stay, so the user is never stuck.

import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonVariants } from "@/components/ui/button";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error); // visible in the browser console, for debugging
  }, [error]);

  // Errors from the server only carry an id ("digest"): details stay in the server logs.
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    <div role="alert" className="space-y-4 py-16 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="text-muted-foreground">
        {typeof navigator !== "undefined" && !navigator.onLine
          ? "You seem to be offline. Check your connection and try again."
          : "Sorry, this page couldn't be loaded. Please try again in a moment."}
      </p>
      <div className="flex justify-center gap-2">
        <Button onClick={() => retry()}>Try again</Button>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>Back to the ideas</Link>
      </div>
      {digest && <p className="text-xs text-muted-foreground">Error reference: {digest}</p>}
    </div>
  );
}
