import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MessageSquare, Pin, ThumbsUp } from "lucide-react";
import { AdminIdeaActions } from "@/components/admin/admin-idea-actions";
import { StatusBadge } from "@/components/ideas/status-badge";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { IdeaStatus } from "@/generated/prisma/enums";
import { CATEGORY_LABELS } from "@/lib/categories";
import { formatDate, plural } from "@/lib/format";
import { cn } from "@/lib/utils";
import { getAdminDashboard, type AdminIdea } from "@/server/ideas/admin-service";
import { adminMovesFor } from "@/server/ideas/rules";
import { isAdmin, requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Admin dashboard", robots: { index: false } };

const TABS: { status: IdeaStatus; label: string }[] = [
  { status: "PENDING", label: "Pending" },
  { status: "APPROVED", label: "Approved" },
  { status: "REJECTED", label: "Rejected" },
  { status: "ARCHIVED", label: "Archived" },
];

export default function AdminPage(props: PageProps<"/admin">) {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Admin dashboard</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
        <Dashboard searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Dashboard({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  const user = await requireUser("/admin");
  if (!isAdmin(user)) {
    // BR09: members can't see this page (and every action re-checks on the server).
    return (
      <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-destructive">
        Access denied: only the admin can open this page.
      </p>
    );
  }

  const params = await searchParams;
  const status = TABS.find((t) => t.status === params.status)?.status ?? "PENDING";
  const page = Math.max(1, Number.parseInt(String(params.page ?? "1"), 10) || 1);
  const { ideas, counts, pageCount } = await getAdminDashboard(status, page);

  return (
    <div className="space-y-5">
      <nav aria-label="Idea status" className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <Link
            key={tab.status}
            href={`/admin?status=${tab.status}`}
            aria-current={tab.status === status ? "page" : undefined}
            className={cn(buttonVariants({ variant: tab.status === status ? "default" : "outline", size: "sm" }))}
          >
            {tab.label} ({counts[tab.status] ?? 0})
          </Link>
        ))}
      </nav>

      {ideas.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          {status === "PENDING" ? "Nothing to review. 🎉" : "No ideas here."}
        </p>
      ) : (
        <ul className="space-y-4">
          {ideas.map((idea) => (
            <li key={idea.id}>
              <AdminIdeaCard idea={idea} />
            </li>
          ))}
        </ul>
      )}

      {pageCount > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-between text-sm">
          {page > 1 ? <Link href={`/admin?status=${status}&page=${page - 1}`} className={buttonVariants({ variant: "outline", size: "sm" })}>← Previous</Link> : <span />}
          <span className="text-muted-foreground">Page {page} of {pageCount}</span>
          {page < pageCount ? <Link href={`/admin?status=${status}&page=${page + 1}`} className={buttonVariants({ variant: "outline", size: "sm" })}>Next →</Link> : <span />}
        </nav>
      )}
    </div>
  );
}

function AdminIdeaCard({ idea }: { idea: AdminIdea }) {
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
          by @{idea.author.username} · submitted {formatDate(idea.createdAt)}
          {idea.publishedAt && ` · published ${formatDate(idea.publishedAt)}`}
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* The full text, so the admin can review it before deciding. */}
        <p className="whitespace-pre-line text-sm">{idea.description}</p>
        {idea.rejectionReason && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-900">
            <span className="font-medium">Reason given: </span>
            {idea.rejectionReason}
          </p>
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
      {adminMovesFor(idea.status, idea.isFeatured).length > 0 && (
        <CardFooter>
          <AdminIdeaActions ideaId={idea.id} moves={adminMovesFor(idea.status, idea.isFeatured)} />
        </CardFooter>
      )}
    </Card>
  );
}
