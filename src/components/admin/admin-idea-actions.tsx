"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { adminAction } from "@/app/admin/actions";
import { OFFLINE_MESSAGE, withOfflineGuard } from "@/lib/network";
import type { AdminMove } from "@/server/ideas/rules";

const LABELS: Record<AdminMove, string> = {
  approve: "Approve",
  reject: "Reject…",
  pin: "Pin",
  unpin: "Unpin",
  archive: "Archive",
  restore: "Restore",
};

/** The admin buttons for one idea. Only the moves allowed for its status are passed in. */
export function AdminIdeaActions({ ideaId, moves }: { ideaId: number; moves: AdminMove[] }) {
  const [state, formAction, pending] = useActionState(
    withOfflineGuard(adminAction, (formData) => ({ error: OFFLINE_MESSAGE, reason: String(formData.get("reason") ?? "") })),
    null,
  );
  const [rejecting, setRejecting] = useState(false);

  return (
    <div className="w-full space-y-3">
      <form action={formAction} className="flex flex-wrap gap-2">
        <input type="hidden" name="ideaId" value={ideaId} />
        {moves
          .filter((move) => move !== "reject")
          .map((move) => (
            <Button key={move} type="submit" name="move" value={move} size="sm" disabled={pending}
              variant={move === "approve" ? "default" : move === "archive" ? "destructive" : "outline"}>
              {LABELS[move]}
            </Button>
          ))}
        {moves.includes("reject") && !rejecting && (
          <Button type="button" size="sm" variant="destructive" onClick={() => setRejecting(true)} disabled={pending}>
            {LABELS.reject}
          </Button>
        )}
      </form>

      {rejecting && (
        <form action={formAction} className="space-y-2 rounded-lg border p-3" noValidate>
          <input type="hidden" name="ideaId" value={ideaId} />
          <input type="hidden" name="move" value="reject" />
          <Label htmlFor={`reason-${ideaId}`}>Reason for rejection (the author will see it)</Label>
          <Textarea id={`reason-${ideaId}`} key={state?.reason} defaultValue={state?.reason} name="reason" rows={3} required aria-invalid={!!state?.reasonError}
            placeholder="e.g. The club has no budget for this yet. Could it work with free tools?" />
          {state?.reasonError && <p className="text-sm text-destructive">{state.reasonError}</p>}
          <div className="flex gap-2">
            <Button type="submit" size="sm" variant="destructive" disabled={pending}>Confirm rejection</Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setRejecting(false)}>Cancel</Button>
          </div>
        </form>
      )}

      {pending && <p className="text-sm text-muted-foreground">Saving…</p>}
      {state?.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state?.ok && <p role="status" className="text-sm text-emerald-700">{state.ok}</p>}
    </div>
  );
}
