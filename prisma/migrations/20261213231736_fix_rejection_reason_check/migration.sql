-- BR12 fix: the first version of this rule let a REJECTED idea have no reason.
-- Why: when rejection_reason is NULL, length(trim(NULL)) is NULL ("unknown"),
-- and PostgreSQL only blocks a CHECK that is FALSE, not one that is unknown.
-- The new rule says explicitly that the reason must exist (IS NOT NULL).
ALTER TABLE "ideas" DROP CONSTRAINT "ideas_rejected_needs_reason";

ALTER TABLE "ideas" ADD CONSTRAINT "ideas_rejected_needs_reason"
    CHECK ("status" <> 'REJECTED' OR ("rejection_reason" IS NOT NULL AND length(trim("rejection_reason")) > 0));
