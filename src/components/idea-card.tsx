import Link from "next/link";
import { MessageSquare, Pin, ThumbsUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CATEGORY_LABELS } from "@/lib/categories";
import { cn } from "@/lib/utils";
import { formatDate, plural } from "@/lib/format";
import type { FeedIdea } from "@/server/queries/ideas";

/** One idea in the feed: a short preview that links to the full page. */
export function IdeaCard({ idea }: { idea: FeedIdea }) {
  return (
    <Card className={cn("relative transition duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-brand/15 hover:ring-brand/50 motion-reduce:hover:translate-y-0",
        idea.isFeatured && "ring-2 ring-brand/60 bg-linear-to-br from-sky-50 to-card")}>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{CATEGORY_LABELS[idea.category]}</Badge>
          {idea.isFeatured && (
            <Badge>
              <Pin aria-hidden /> Pinned
            </Badge>
          )}
        </div>
        <CardTitle className="text-xl font-bold tracking-tight">
          {/* The link covers the whole card thanks to the "after:" layer. */}
          <Link href={`/ideas/${idea.id}`} className="after:absolute after:inset-0 hover:underline">
            {idea.title}
          </Link>
        </CardTitle>
        <CardDescription>
          by{" "}
          {/* z-10 puts this link above the card-wide link */}
          <Link href={`/u/${idea.author.username}`} className="relative z-10 hover:underline">
            @{idea.author.username}
          </Link>{" "}
          · {formatDate(idea.publishedAt)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="line-clamp-3 text-muted-foreground">{idea.description}</p>
      </CardContent>
      <CardFooter className="gap-4 text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-0.5 font-medium text-sky-800">
          <ThumbsUp className="size-4" aria-hidden /> {plural(idea._count.votes, "vote")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MessageSquare className="size-4" aria-hidden /> {plural(idea._count.comments, "comment")}
        </span>
      </CardFooter>
    </Card>
  );
}
