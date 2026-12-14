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
 * BR14: any edit sends the idea back to review. It also loses its pin
 * (BR10: only approved ideas can be pinned) and the old rejection reason.
 */
export const BACK_TO_REVIEW = {
  status: "PENDING",
  isFeatured: false,
  rejectionReason: null,
  publishedAt: null,
} as const;
