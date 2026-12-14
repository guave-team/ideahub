"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { rejectionSchema } from "@/lib/validation/review";
import { applyAdminMove, rejectIdea } from "@/server/ideas/admin-service";
import { ADMIN_MOVES, type AdminMove } from "@/server/ideas/rules";
import { IdeaError } from "@/server/ideas/service";
import { requireAdmin } from "@/server/session";

export type AdminActionState = { ok?: string; error?: string; reasonError?: string; reason?: string } | null;

const DONE: Record<AdminMove, string> = {
  approve: "Approved: the idea is now in the public feed.",
  reject: "Rejected: the author can see your reason.",
  pin: "Pinned: the idea is shown first in the feed.",
  unpin: "Unpinned.",
  archive: "Archived: the idea left the feed. Votes and comments are kept.",
  restore: "Restored: the idea is back in the feed.",
};

// Everything coming from the browser is checked, even from the admin's page.
const moveSchema = z.object({
  ideaId: z.coerce.number().int().positive(),
  move: z.enum(Object.keys(ADMIN_MOVES) as [AdminMove, ...AdminMove[]]),
});

export async function adminAction(_prev: AdminActionState, formData: FormData): Promise<AdminActionState> {
  await requireAdmin(); // BR09: checked on the server for every single action

  const parsed = moveSchema.safeParse({ ideaId: formData.get("ideaId"), move: formData.get("move") });
  if (!parsed.success) return { error: "Invalid request." };
  const { ideaId, move } = parsed.data;

  try {
    if (move === "reject") {
      const typed = String(formData.get("reason") ?? "");
      const reason = rejectionSchema.safeParse({ reason: typed });
      // Send the text back too, so the admin doesn't have to type it again.
      if (!reason.success) return { reasonError: z.flattenError(reason.error).fieldErrors.reason?.[0], reason: typed };
      await rejectIdea(ideaId, reason.data.reason);
    } else {
      await applyAdminMove(ideaId, move);
    }
  } catch (error) {
    if (error instanceof IdeaError) return { error: error.message };
    throw error;
  }

  // The public feed and idea pages are cached: refresh them now.
  updateTag("ideas");
  return { ok: DONE[move] };
}
