import Link from "next/link";
import { Lightbulb } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="border-b bg-background/80 backdrop-blur supports-backdrop-filter:bg-background/60 sticky top-0 z-10">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Lightbulb className="size-5 text-primary" aria-hidden />
          IdeaHub
        </Link>
        <nav className="flex items-center gap-4 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            Ideas
          </Link>
          {/* Log in / Sign up links arrive with accounts (F2). */}
        </nav>
      </div>
    </header>
  );
}
