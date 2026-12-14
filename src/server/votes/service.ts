// Voting (F5). Upvotes only; one vote per member per idea.

import { db } from "@/server/db";
import { IdeaError } from "@/server/ideas/service";

/**
 * Sets the member's vote to "voted" or "not voted".
 * We set a state instead of "toggling", so a double click or a request sent
 * twice can never flip the vote back by accident (the operation is "idempotent").
 */
export async function setVote(userId: number, ideaId: number, voted: boolean) {
  // BR15: only approved ideas take votes. Pending ideas are private and
  // archived ideas are frozen (their votes stay, but don't change).
  const idea = await db.idea.findFirst({ where: { id: ideaId, status: "APPROVED" }, select: { id: true } });
  if (!idea) throw new IdeaError("Voting is closed for this idea.");

  if (voted) {
    // BR06: the database's unique rule (user_id, idea_id) allows one vote;
    // skipDuplicates turns a second vote into "nothing to do" instead of an error.
    await db.vote.createMany({ data: [{ userId, ideaId }], skipDuplicates: true });
  } else {
    await db.vote.deleteMany({ where: { userId, ideaId } }); // BR07: remove my vote
  }
  return db.vote.count({ where: { ideaId } });
}

/** Did this member vote for this idea? Private: never put in a shared cache. */
export async function hasVoted(userId: number, ideaId: number) {
  const vote = await db.vote.findUnique({
    where: { userId_ideaId: { userId, ideaId } },
    select: { id: true },
  });
  return vote !== null;
}
