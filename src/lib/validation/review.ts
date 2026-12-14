import { z } from "zod";

/** BR12: a rejection must explain why, so the author can improve the idea. */
export const rejectionSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(10, "Please explain the reason in at least 10 characters.")
    .max(1000, "The reason can have at most 1000 characters."),
});
