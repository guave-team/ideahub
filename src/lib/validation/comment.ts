import { z } from "zod";

export const COMMENT_MAX = 2000;

export const commentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(2, "Write at least 2 characters.")
    .max(COMMENT_MAX, `A comment can have at most ${COMMENT_MAX} characters.`),
});
