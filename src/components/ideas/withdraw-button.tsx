"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { withdrawIdeaAction } from "@/app/ideas/actions";

/** Asks for confirmation, then withdraws the idea (delete or archive). */
export function WithdrawButton({ ideaId, willDelete }: { ideaId: number; willDelete: boolean }) {
  const question = willDelete
    ? "Withdraw this idea? It will be deleted. This can't be undone."
    : "Withdraw this idea? It will be archived: removed from the feed, but its votes and comments are kept.";

  return (
    <form
      action={withdrawIdeaAction.bind(null, ideaId)}
      onSubmit={(event) => {
        if (!window.confirm(question)) event.preventDefault();
      }}
    >
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="destructive" size="sm" disabled={pending}>
      {pending ? "Withdrawing…" : "Withdraw"}
    </Button>
  );
}
