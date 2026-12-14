// The life of an idea, written in ONE place so the app can never reach an
// impossible state (for example a pinned idea that is still pending).
//
//   new idea ─► PENDING ─► (admin) ─► APPROVED ─► (admin) ─► ARCHIVED
//                  ▲           └────► REJECTED      │
//                  └── author edits ◄──────┴────────┘
//
// Pure functions (no database), so they are easy to test.

import type { IdeaStatus } from "@/generated/prisma/enums";

/** BR13/BR14: the author can edit a pending, approved or rejected idea. Archived ideas are frozen. */
export const EDITABLE_STATUSES: IdeaStatus[] = ["PENDING", "APPROVED", "REJECTED"];

export function canEdit(status: IdeaStatus): boolean {
  return EDITABLE_STATUSES.includes(status);
}

/**
 * What "withdraw" does (our decision, the PDF doesn't define it):
 * - pending or rejected → deleted (nobody else has seen it yet)
 * - approved → archived (it keeps its votes and comments, but leaves the feed)
 * - archived → nothing more to do
 */
export function withdrawEffect(status: IdeaStatus): "delete" | "archive" | null {
  if (status === "PENDING" || status === "REJECTED") return "delete";
  if (status === "APPROVED") return "archive";
  return null;
}

/**
 * Admin moves (F4, BR09–BR12, BR15). "from" lists the statuses where the
 * move is allowed; anything else is refused, so impossible states can't happen.
 */
export const ADMIN_MOVES = {
  approve: { from: ["PENDING"], label: "Approve" }, // BR09
  reject: { from: ["PENDING"], label: "Reject" }, // BR12: needs a reason
  pin: { from: ["APPROVED"], label: "Pin" }, // BR10: only approved ideas
  unpin: { from: ["APPROVED"], label: "Unpin" },
  archive: { from: ["APPROVED"], label: "Archive" }, // BR15
  restore: { from: ["ARCHIVED"], label: "Restore" },
} as const satisfies Record<string, { from: IdeaStatus[]; label: string }>;

export type AdminMove = keyof typeof ADMIN_MOVES;

/** The admin buttons to show for an idea in this state. */
export function adminMovesFor(status: IdeaStatus, isFeatured: boolean): AdminMove[] {
  return (Object.keys(ADMIN_MOVES) as AdminMove[]).filter((move) => {
    if (!(ADMIN_MOVES[move].from as readonly IdeaStatus[]).includes(status)) return false;
    if (move === "pin") return !isFeatured;
    if (move === "unpin") return isFeatured;
    return true;
  });
}

/**
 * BR14: any edit sends the idea back to review. It also loses its pin
 * (BR10: only approved ideas can be pinned) and the old rejection reason.
 */
export const BACK_TO_REVIEW = {
  status: "PENDING",
  isFeatured: false,
  rejectionReason: null,
  publishedAt: null,
} as const;
