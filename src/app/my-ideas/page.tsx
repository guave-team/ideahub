import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MessageSquare, Pin, ThumbsUp } from "lucide-react";
import { StatusBadge } from "@/components/ideas/status-badge";
import { WithdrawButton } from "@/components/ideas/withdraw-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CATEGORY_LABELS } from "@/lib/categories";
import { formatDate, plural } from "@/lib/format";
import { canEdit, withdrawEffect } from "@/server/ideas/rules";
import { getMyIdeas, type MyIdea } from "@/server/ideas/service";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "My ideas", robots: { index: false } };

const MESSAGES: Record<string, string> = {
  submitted: "Your idea was submitted. It will appear in the feed once the admin approves it.",
  updated: "Your changes were saved. The idea is back in review.",
  deleted: "Your idea was withdrawn and deleted.",
  archived: "Your idea was withdrawn and archived.",
  error: "That action wasn't possible. The idea may have changed; please try again.",
};

export default function MyIdeasPage(props: PageProps<"/my-ideas">) {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">My ideas</h1>
        <Link href="/ideas/new" className={buttonVariants()}>
          Propose an idea
        </Link>
      </header>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}>
        <MyIdeasList searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function MyIdeasList({ searchParams }: Pick<PageProps<"/my-ideas">, "searchParams">) {
  const user = await requireUser("/my-ideas");
  const [ideas, { done }] = await Promise.all([getMyIdeas(Number(user.id)), searchParams]);
  const message = typeof done === "string" ? MESSAGES[done] : undefined;

  return (
    <>
      {message && (
        <p role="status" className="rounded-lg border bg-muted/50 p-3 text-sm">
          {message}
        </p>
      )}
      {ideas.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          You haven&apos;t proposed any ideas yet.
        </p>
      ) : (
        <ul className="space-y-4">
          {ideas.map((idea) => (
            <li key={idea.id}>
              <MyIdeaCard idea={idea} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function MyIdeaCard({ idea }: { idea: MyIdea }) {
  const effect = withdrawEffect(idea.status);
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={idea.status} />
          <Badge variant="secondary">{CATEGORY_LABELS[idea.category]}</Badge>
          {idea.isFeatured && (
            <Badge>
              <Pin aria-hidden /> Pinned
            </Badge>
          )}
        </div>
        <CardTitle className="text-lg">
          {idea.status === "APPROVED" ? (
            <Link href={`/ideas/${idea.id}`} className="hover:underline">{idea.title}</Link>
          ) : (
            idea.title
          )}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Submitted {formatDate(idea.createdAt)}
          {idea.publishedAt && ` · Published ${formatDate(idea.publishedAt)}`}
        </p>
      </CardHeader>

      <CardContent className="space-y-3">
        {idea.status === "REJECTED" && idea.rejectionReason && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-900">
            <p className="font-medium">Reason for rejection</p>
            <p className="whitespace-pre-line">{idea.rejectionReason}</p>
            <p className="mt-1 text-red-800">You can edit the idea and submit it again.</p>
          </div>
        )}
        <div className="flex gap-4 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <ThumbsUp className="size-4" aria-hidden /> {plural(idea._count.votes, "vote")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MessageSquare className="size-4" aria-hidden /> {plural(idea._count.comments, "comment")}
          </span>
        </div>
      </CardContent>

      {(canEdit(idea.status) || effect) && (
        <CardFooter className="gap-2">
          {canEdit(idea.status) && (
            <Link href={`/ideas/${idea.id}/edit`} className={buttonVariants({ variant: "outline", size: "sm" })}>
              {idea.status === "REJECTED" ? "Edit & resubmit" : "Edit"}
            </Link>
          )}
          {effect && <WithdrawButton ideaId={idea.id} willDelete={effect === "delete"} />}
        </CardFooter>
      )}
    </Card>
  );
}
