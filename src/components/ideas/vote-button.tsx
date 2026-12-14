"use client";

// The vote button. "Optimistic UI": the button changes the moment you click,
// then the server confirms. If the server refuses, it goes back and explains why.

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { ThumbsUp } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { plural } from "@/lib/format";
import { cn } from "@/lib/utils";
import { voteAction } from "@/app/ideas/[id]/vote-actions";
import { OFFLINE_MESSAGE, isNetworkError } from "@/lib/network";

type Props = { ideaId: number; count: number; voted: boolean; loggedIn: boolean };

export function VoteButton({ ideaId, count, voted, loggedIn }: Props) {
  const [optimistic, setOptimistic] = useOptimistic({ count, voted });
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!loggedIn) {
    return (
      <Link href={`/login?next=/ideas/${ideaId}`} className={cn(buttonVariants({ variant: "outline" }), "gap-2")}>
        <ThumbsUp className="size-4" aria-hidden /> {plural(count, "vote")} · Log in to vote
      </Link>
    );
  }

  function toggle() {
    const next = !optimistic.voted;
    setError(null);
    startTransition(async () => {
      setOptimistic({ voted: next, count: optimistic.count + (next ? 1 : -1) });
      try {
        const result = await voteAction(ideaId, next);
        if (!result.ok) setError(result.error); // the button goes back by itself
      } catch (error) {
        if (!isNetworkError(error)) throw error;
        setError(OFFLINE_MESSAGE);
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        type="button"
        onClick={toggle}
        disabled={isPending}
        variant={optimistic.voted ? "default" : "outline"}
        aria-pressed={optimistic.voted}
        className="gap-2"
      >
        <ThumbsUp className={cn("size-4", optimistic.voted && "fill-current")} aria-hidden />
        {optimistic.voted ? "Voted" : "Vote"} · {plural(optimistic.count, "vote")}
      </Button>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
