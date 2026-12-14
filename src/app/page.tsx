import Link from "next/link";
import { Suspense } from "react";
import { IdeaCard } from "@/components/idea-card";
import { buttonVariants } from "@/components/ui/button";
import { getFeedPage } from "@/server/queries/ideas";

// The public feed (F1). The title and intro are static, so Next.js prerenders
// them; the list depends on ?page=… in the URL, so it streams in at request time.
export default function HomePage(props: PageProps<"/">) {
  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Ideas from the CSCC community</h1>
        <p className="text-muted-foreground">
          Approved ideas from club members. Pinned ideas come first.
        </p>
      </section>
      <Suspense fallback={<FeedSkeleton />}>
        <Feed searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Feed({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const page = parsePage((await searchParams).page);
  const { ideas, pageCount } = await getFeedPage(page);

  if (ideas.length === 0) {
    return (
      <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
        {page === 1 ? "No ideas have been published yet." : "This page is empty."}
      </p>
    );
  }

  return (
    <>
      <ul className="space-y-4">
        {ideas.map((idea) => (
          <li key={idea.id}>
            <IdeaCard idea={idea} />
          </li>
        ))}
      </ul>
      {pageCount > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-between">
          <PageLink page={page - 1} disabled={page <= 1}>← Newer</PageLink>
          <span className="text-sm text-muted-foreground">
            Page {page} of {pageCount}
          </span>
          <PageLink page={page + 1} disabled={page >= pageCount}>Older →</PageLink>
        </nav>
      )}
    </>
  );
}

function PageLink({ page, disabled, children }: { page: number; disabled: boolean; children: React.ReactNode }) {
  const className = buttonVariants({ variant: "outline" });
  if (disabled) {
    return <span className={`${className} pointer-events-none opacity-50`} aria-disabled>{children}</span>;
  }
  return <Link href={page === 1 ? "/" : `/?page=${page}`} className={className}>{children}</Link>;
}

/** Turns "?page=abc" or "?page=-3" into a safe page number (1 or more). */
function parsePage(value: string | string[] | undefined): number {
  const page = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

function FeedSkeleton() {
  return (
    <ul className="space-y-4" aria-busy="true" aria-label="Loading ideas">
      {[1, 2, 3].map((n) => (
        <li key={n} className="h-44 animate-pulse rounded-xl bg-muted" />
      ))}
    </ul>
  );
}
