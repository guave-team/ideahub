// Comments (F6): flat (no replies). Members comment on approved ideas;
// authors edit/delete their own (BR08); the admin can delete any (moderation).

import { db } from "@/server/db";
import { IdeaError } from "@/server/ideas/service";

/** Only approved ideas are open for discussion. Archived ones are frozen (BR15). */
const OPEN_IDEA = { status: "APPROVED" } as const;

export async function addComment(userId: number, ideaId: number, content: string) {
  const idea = await db.idea.findFirst({ where: { id: ideaId, ...OPEN_IDEA }, select: { id: true } });
  if (!idea) throw new IdeaError("Comments are closed for this idea.");
  await db.comment.create({ data: { userId, ideaId, content } });
}

/** BR08: only the comment's author, and only while the idea is open. */
export async function editComment(userId: number, commentId: number, content: string) {
  const { count } = await db.comment.updateMany({
    where: { id: commentId, userId, idea: OPEN_IDEA },
    data: { content },
  });
  if (count === 0) throw new IdeaError("This comment can't be edited.");
}

/** BR08: the author while the idea is open; the admin always (moderation). */
export async function deleteComment(user: { id: number; isAdmin: boolean }, commentId: number) {
  const { count } = await db.comment.deleteMany({
    where: user.isAdmin ? { id: commentId } : { id: commentId, userId: user.id, idea: OPEN_IDEA },
  });
  if (count === 0) throw new IdeaError("This comment can't be deleted.");
}
