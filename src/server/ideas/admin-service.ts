// Admin-only business logic (F4). The actions check the admin role before
// calling these functions; the database checks the rules (CHECK constraints).

import { cache } from "react";
import type { IdeaStatus } from "@/generated/prisma/enums";
import { db } from "@/server/db";
import { ADMIN_MOVES, type AdminMove } from "@/server/ideas/rules";
import { IdeaError } from "@/server/ideas/service";

/** What each move changes in the database. */
function changesFor(move: Exclude<AdminMove, "reject">) {
  switch (move) {
    case "approve":
      return { status: "APPROVED", publishedAt: new Date(), rejectionReason: null } as const;
    case "pin":
      return { isFeatured: true };
    case "unpin":
      return { isFeatured: false };
    case "archive":
      return { status: "ARCHIVED", isFeatured: false } as const; // BR10: archived can't stay pinned
    case "restore":
      return { status: "APPROVED" } as const;
  }
}

export async function applyAdminMove(ideaId: number, move: Exclude<AdminMove, "reject">) {
  // "status in from" inside the query: if the idea changed in the meantime
  // (e.g. the author withdrew it), nothing is updated.
  const { count } = await db.idea.updateMany({
    where: { id: ideaId, status: { in: [...ADMIN_MOVES[move].from] } },
    data: changesFor(move),
  });
  if (count === 0) throw new IdeaError("This idea changed in the meantime. Please reload the page.");
}

/** BR12: reject with a reason the author will see. */
export async function rejectIdea(ideaId: number, reason: string) {
  const { count } = await db.idea.updateMany({
    where: { id: ideaId, status: { in: [...ADMIN_MOVES.reject.from] } },
    data: { status: "REJECTED", rejectionReason: reason, isFeatured: false },
  });
  if (count === 0) throw new IdeaError("This idea changed in the meantime. Please reload the page.");
}

/**
 * How many ideas wait for review. Only call it after checking the user is an admin.
 * cache(): the header and the home notice both ask, but the database is queried once per request.
 */
export const countPending = cache(() => db.idea.count({ where: { status: "PENDING" } }));

export const ADMIN_PAGE_SIZE = 20;

/** Ideas in one status tab, plus how many ideas are in each status. */
export async function getAdminDashboard(status: IdeaStatus, page: number) {
  const [ideas, total, groups] = await Promise.all([
    db.idea.findMany({
      where: { status },
      // Pending: oldest first (first come, first served). Others: newest first.
      orderBy: status === "PENDING" ? { createdAt: "asc" } : { updatedAt: "desc" },
      skip: (page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        status: true,
        isFeatured: true,
        rejectionReason: true,
        createdAt: true,
        publishedAt: true,
        author: { select: { username: true } },
        _count: { select: { votes: true, comments: true } },
      },
    }),
    db.idea.count({ where: { status } }),
    db.idea.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const counts = Object.fromEntries(groups.map((g) => [g.status, g._count._all])) as Partial<Record<IdeaStatus, number>>;
  return { ideas, counts, pageCount: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)) };
}

export type AdminIdea = Awaited<ReturnType<typeof getAdminDashboard>>["ideas"][number];
