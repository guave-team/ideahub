// Business logic for a member's own ideas (F3). Only server code calls this.
// Every write checks ownership inside the database query itself
// (where: { id, userId }), so a member can never touch someone else's idea (BR08).

import { db } from "@/server/db";
import type { IdeaInput } from "@/lib/validation/idea";
import { BACK_TO_REVIEW, EDITABLE_STATUSES, withdrawEffect } from "@/server/ideas/rules";

/** An expected problem, with a message we can show to the user. */
export class IdeaError extends Error {}

/** BR03: a new idea always starts as PENDING. The status never comes from the form. */
export async function createIdea(authorId: number, input: IdeaInput) {
  return db.idea.create({
    data: { ...input, userId: authorId, status: "PENDING" },
    select: { id: true },
  });
}

/** BR13/BR14: the author edits the idea, and it goes back to review. */
export async function updateIdea(authorId: number, ideaId: number, input: IdeaInput) {
  const { count } = await db.idea.updateMany({
    where: { id: ideaId, userId: authorId, status: { in: EDITABLE_STATUSES } },
    data: { ...input, ...BACK_TO_REVIEW },
  });
  if (count === 0) throw new IdeaError("This idea can't be edited (it may be archived or not yours).");
}

/** Withdraw: delete a pending/rejected idea, archive an approved one. */
export async function withdrawIdea(authorId: number, ideaId: number) {
  const idea = await db.idea.findFirst({
    where: { id: ideaId, userId: authorId },
    select: { status: true },
  });
  const effect = idea && withdrawEffect(idea.status);
  if (!idea || !effect) throw new IdeaError("This idea can't be withdrawn.");

  // The status is repeated in "where", so if an admin changed it in the
  // meantime, nothing happens instead of doing the wrong thing.
  const { count } =
    effect === "delete"
      ? await db.idea.deleteMany({ where: { id: ideaId, userId: authorId, status: idea.status } })
      : await db.idea.updateMany({
          where: { id: ideaId, userId: authorId, status: "APPROVED" },
          data: { status: "ARCHIVED", isFeatured: false },
        });
  if (count === 0) throw new IdeaError("This idea changed in the meantime. Please reload the page.");
  return effect;
}

/** My Ideas: all of the member's ideas, every status. Private data, never cached. */
export async function getMyIdeas(authorId: number) {
  return db.idea.findMany({
    where: { userId: authorId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      category: true,
      status: true,
      isFeatured: true,
      rejectionReason: true,
      createdAt: true,
      publishedAt: true,
      updatedAt: true,
      _count: { select: { votes: true, comments: true } },
    },
  });
}

/** One of the member's own ideas (for the edit page), or null. */
export async function getMyIdea(authorId: number, ideaId: number) {
  return db.idea.findFirst({
    where: { id: ideaId, userId: authorId },
    select: { id: true, title: true, description: true, category: true, status: true, rejectionReason: true },
  });
}

export type MyIdea = Awaited<ReturnType<typeof getMyIdeas>>[number];
