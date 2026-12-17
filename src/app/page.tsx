import Image from "next/image";
import Link from "next/link";
import { ArrowDown, Lightbulb, MessagesSquare, ShieldCheck } from "lucide-react";
import { Suspense } from "react";
import { ReviewNotice } from "@/components/admin/review-notice";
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
    <div className="space-y-10">
      {/* Admins only: depends on the login cookie, so it streams in */}
      <Suspense fallback={null}>
        <ReviewNotice />
      </Suspense>
      <Hero />
      <HowItWorks />
      <section aria-labelledby="ideas" className="scroll-mt-24 space-y-6">
        <div className="space-y-1">
          <h2 id="ideas" className="font-display text-3xl font-extrabold tracking-tight">
            Ideas from the CSCC community
          </h2>
          <p className="text-muted-foreground">Approved ideas from club members. Pinned ideas come first.</p>
        </div>
        <Suspense fallback={<FeedSkeleton />}>
          <Feed searchParams={props.searchParams} />
        </Suspense>
      </section>
    </div>
  );
}

/** Big welcome block: bold title, short pitch, two buttons and the club logo. */
function Hero() {
  return (
    <section className="relative isolate overflow-hidden rounded-3xl border bg-linear-to-br from-sky-50 via-background to-background px-6 py-10 sm:px-10 sm:py-14">
      <div className="dot-grid absolute inset-0 -z-10 mask-[radial-gradient(ellipse_at_top_right,black,transparent_70%)]" aria-hidden />
      <div className="absolute -top-24 -right-24 -z-10 size-72 rounded-full bg-brand/25 blur-3xl" aria-hidden />

      <div className="flex items-center gap-8">
        <div className="flex-1 space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1 text-sm font-medium">
            <span className="size-2 rounded-full bg-brand" aria-hidden />
            Got an idea for the CSCC club?
          </p>
          <h1 className="font-display text-5xl leading-[0.95] font-extrabold tracking-tight text-ink sm:text-7xl">
            Share it.
            <br />
            Vote it.
            <br />
            <span className="marker text-primary">Build it.</span>
          </h1>
          <p className="max-w-md text-lg text-muted-foreground">
            Members propose projects, events and improvements. The community votes, admins review, and the best
            ideas come to life.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/ideas/new" className={buttonVariants({ size: "lg" })}>
              <Lightbulb aria-hidden /> Propose an idea
            </Link>
            <Link href="#ideas" className={buttonVariants({ size: "lg", variant: "outline" })}>
              Browse ideas <ArrowDown aria-hidden />
            </Link>
          </div>
        </div>
        <Image
          src="/brand/cscc-logo.png"
          alt="CSCC club logo"
          width={200}
          height={208}
          className="animate-float hidden drop-shadow-xl sm:block"
        />
      </div>
    </section>
  );
}

const STEPS = [
  { icon: Lightbulb, title: "Propose", text: "Write your idea in a few lines." },
  { icon: ShieldCheck, title: "Review", text: "Admins check that it fits the club." },
  { icon: MessagesSquare, title: "Vote & discuss", text: "Members upvote and comment the best ones." },
];

function HowItWorks() {
  return (
    <section aria-label="How it works">
      <ol className="grid gap-3 sm:grid-cols-3">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex gap-3 rounded-2xl border bg-card p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <step.icon className="size-5" aria-hidden />
            </span>
            <div>
              <p className="font-display font-bold">
                {i + 1}. {step.title}
              </p>
              <p className="text-sm text-muted-foreground">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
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
