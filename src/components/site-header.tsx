import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { UserNav } from "@/components/user-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur supports-backdrop-filter:bg-background/60">
      {/* thin brand stripe: CSCC blue fading into the logo's black */}
      <div className="h-1 bg-linear-to-r from-brand via-primary to-ink" aria-hidden />
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-4 px-4">
        <nav className="flex items-center gap-5 text-sm">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/brand/cscc-mark.png" alt="" width={34} height={28} loading="eager" />
            <span className="font-display text-xl font-extrabold tracking-tight">
              Idea<span className="text-primary">Hub</span>
            </span>
          </Link>
          <Link href="/" className="text-muted-foreground hover:text-foreground">
            Ideas
          </Link>
        </nav>
        {/* The user part depends on the login cookie, so it streams in;
            the rest of the header is prerendered and shows instantly. */}
        <Suspense fallback={<div className="h-7 w-32 animate-pulse rounded-lg bg-muted" />}>
          <UserNav />
        </Suspense>
      </div>
    </header>
  );
}
