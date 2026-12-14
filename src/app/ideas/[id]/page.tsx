import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Pin, ThumbsUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CATEGORY_LABELS } from "@/lib/categories";
import { formatDate, plural } from "@/lib/format";
import { Avatar } from "@/components/avatar";
import { VoteButton } from "@/components/ideas/vote-button";
import { getPublicIdea } from "@/server/queries/ideas";
import { CommentList, NewCommentForm, type DiscussionComment } from "@/components/ideas/discussion";
import { getSession, isAdmin } from "@/server/session";
import { hasVoted } from "@/server/votes/service";

// Idea details page (F1): full text, author, date, votes and the discussion.
// Pending, rejected and archived ideas give "404 Not found" (BR04).

/** Turns the "[id]" part of the URL into a number, or null if it is not one. */
function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 && id <= 2_147_483_647 ? id : null;
}

export async function generateMetadata(props: PageProps<"/ideas/[id]">): Promise<Metadata> {
  const id = parseId((await props.params).id);
  const idea = id === null ? null : await getPublicIdea(id);
  if (!idea) return { title: "Idea not found" };
  const description = idea.description.replace(/\s+/g, " ").slice(0, 160);
  return {
    title: idea.title,
    description,
    alternates: { canonical: `/ideas/${idea.id}` }, // the one official address of this page
    openGraph: {
      type: "article",
      siteName: "IdeaHub",
      images: [OG_IMAGE], // a page's own openGraph replaces the site-wide one, so repeat the image
      title: idea.title,
      description,
      url: `/ideas/${idea.id}`,
      publishedTime: idea.publishedAt?.toISOString(),
      authors: [`@${idea.author.username}`],
    },
  };
}

export default function IdeaPage(props: PageProps<"/ideas/[id]">) {
  return (
    <div className="space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden /> All ideas
      </Link>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" aria-busy="true" />}>
        <IdeaDetails params={props.params} />
      </Suspense>
    </div>
  );
}

async function VoteBox({ ideaId, count }: { ideaId: number; count: number }) {
  const session = await getSession();
  const voted = session ? await hasVoted(Number(session.user.id), ideaId) : false;
  return <VoteButton ideaId={ideaId} count={count} voted={voted} loggedIn={!!session} />;
}

async function Discussion({ ideaId, comments }: { ideaId: number; comments: DiscussionComment[] }) {
  const session = await getSession();
  const viewer = session ? { id: Number(session.user.id), isAdmin: isAdmin(session.user) } : null;
  return (
    <>
      <CommentList comments={comments} viewer={viewer} />
      {viewer ? (
        <NewCommentForm ideaId={ideaId} />
      ) : (
        <p className="text-sm text-muted-foreground">
          <Link href={`/login?next=/ideas/${ideaId}`} className="text-primary underline underline-offset-2 hover:no-underline">Log in</Link> to join
          the discussion.
        </p>
      )}
    </>
  );
}

async function IdeaDetails({ params }: Pick<PageProps<"/ideas/[id]">, "params">) {
  const id = parseId((await params).id);
  const idea = id === null ? null : await getPublicIdea(id);
  if (!idea) notFound();

  return (
    <article className="space-y-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{CATEGORY_LABELS[idea.category]}</Badge>
          {idea.isFeatured && (
            <Badge>
              <Pin aria-hidden /> Pinned
            </Badge>
          )}
        </div>
        <h1 className="text-3xl font-bold tracking-tight">{idea.title}</h1>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Avatar url={idea.author.avatarUrl} name={idea.author.fullName} />
          <p>
            by{" "}
            <Link href={`/u/${idea.author.username}`} className="font-medium text-foreground hover:underline">
              {idea.author.fullName}
            </Link>{" "}
            (@{idea.author.username}) · published {formatDate(idea.publishedAt)}
          </p>
        </div>
      </header>

      {/* whitespace-pre-line keeps the author's line breaks */}
      <p className="leading-7 whitespace-pre-line">{idea.description}</p>

      {/* "Did I vote?" is private, so it loads separately from the shared cached page. */}
      <Suspense
        fallback={
          <p className="inline-flex h-8 items-center gap-2 font-medium">
            <ThumbsUp className="size-4" aria-hidden /> {plural(idea._count.votes, "vote")}
          </p>
        }
      >
        <VoteBox ideaId={idea.id} count={idea._count.votes} />
      </Suspense>

      <Separator />

      <section className="space-y-4" aria-labelledby="discussion">
        <h2 id="discussion" className="text-xl font-semibold">
          Discussion ({idea.comments.length})
        </h2>
        {/* Shown at once without buttons; the viewer's Edit/Delete buttons and
            the form stream in after the login check. */}
        <Suspense fallback={<CommentList comments={idea.comments} viewer={null} />}>
          <Discussion ideaId={idea.id} comments={idea.comments} />
        </Suspense>
      </section>
    </article>
  );
}
