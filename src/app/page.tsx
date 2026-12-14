import Link from "next/link";
import { Suspense } from "react";
import { FeedFilters } from "@/components/feed/feed-filters";
import { IdeaCard } from "@/components/idea-card";
import { buttonVariants } from "@/components/ui/button";
import { CATEGORY_LABELS } from "@/lib/categories";
import { feedHref, parseFeedParams, type FeedParams } from "@/lib/feed-params";
import { plural } from "@/lib/format";
import { getFeedPage } from "@/server/queries/ideas";

// The public feed (F1 + F7). The title is static, so Next.js prerenders it;
// the filters and the list depend on the URL, so they stream in at request time.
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
  const params = parseFeedParams(await searchParams);
  const { ideas, total, pageCount } = await getFeedPage(params);
  const filtered = params.q !== "" || params.category !== null;

  return (
    <>
      <FeedFilters params={params} />

      {filtered && (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {plural(total, "idea")} found
          {params.q && <> for “{params.q}”</>}
          {params.category && <> in {CATEGORY_LABELS[params.category]}</>} ·{" "}
          <Link href="/" className="text-primary underline underline-offset-2 hover:no-underline">Clear filters</Link>
        </p>
      )}

      {ideas.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          {filtered
            ? "No ideas match your search."
            : params.page === 1
              ? "No ideas have been published yet."
              : "This page is empty."}
        </p>
      ) : (
        <ul className="space-y-4">
          {ideas.map((idea) => (
            <li key={idea.id}>
              <IdeaCard idea={idea} />
            </li>
          ))}
        </ul>
      )}

      {pageCount > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-between">
          <PageLink params={params} page={params.page - 1} disabled={params.page <= 1}>← Previous</PageLink>
          <span className="text-sm text-muted-foreground">
            Page {params.page} of {pageCount}
          </span>
          <PageLink params={params} page={params.page + 1} disabled={params.page >= pageCount}>Next →</PageLink>
        </nav>
      )}
    </>
  );
}

function PageLink({ params, page, disabled, children }: { params: FeedParams; page: number; disabled: boolean; children: React.ReactNode }) {
  const className = buttonVariants({ variant: "outline" });
  if (disabled) {
    return <span className={`${className} pointer-events-none opacity-50`} aria-disabled>{children}</span>;
  }
  return <Link href={feedHref(params, { page })} className={className}>{children}</Link>;
}

function FeedSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading ideas">
      <div className="h-9 animate-pulse rounded-lg bg-muted" />
      <ul className="space-y-4">
        {[1, 2, 3].map((n) => (
          <li key={n} className="h-44 animate-pulse rounded-xl bg-muted" />
        ))}
      </ul>
    </div>
  );
}
