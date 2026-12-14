"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { OFFLINE_MESSAGE, isNetworkError } from "@/lib/network";
import { withdrawIdeaAction } from "@/app/ideas/actions";

/** Asks for confirmation, then withdraws the idea (delete or archive). */
export function WithdrawButton({ ideaId, willDelete }: { ideaId: number; willDelete: boolean }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const question = willDelete
    ? "Withdraw this idea? It will be deleted. This can't be undone."
    : "Withdraw this idea? It will be archived: removed from the feed, but its votes and comments are kept.";

  function onClick() {
    if (!window.confirm(question)) return;
    setError(null);
    startTransition(async () => {
      try {
        await withdrawIdeaAction(ideaId); // the server redirects to My Ideas with a message
      } catch (error) {
        if (!isNetworkError(error)) throw error;
        setError(OFFLINE_MESSAGE);
      }
    });
  }

  return (
    <div className="flex flex-col gap-1">
      <Button type="button" variant="destructive" size="sm" onClick={onClick} disabled={pending}>
        {pending ? "Withdrawing…" : "Withdraw"}
      </Button>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
