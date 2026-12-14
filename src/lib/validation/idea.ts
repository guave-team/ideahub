// What a valid idea looks like. Zod checks form data against this "schema"
// on the server, so bad or malicious input never reaches the database.

import { z } from "zod";

export const CATEGORIES = ["PROJECT", "EVENT", "IMPROVEMENT", "OTHER"] as const;

export const TITLE_MIN = 5;
export const TITLE_MAX = 120;
export const DESCRIPTION_MIN = 20;
export const DESCRIPTION_MAX = 5000;

export const ideaSchema = z.object({
  title: z
    .string()
    .trim()
    .min(TITLE_MIN, `The title needs at least ${TITLE_MIN} characters.`)
    .max(TITLE_MAX, `The title can have at most ${TITLE_MAX} characters.`),
  description: z
    .string()
    .trim()
    .min(DESCRIPTION_MIN, `Please describe your idea in at least ${DESCRIPTION_MIN} characters.`)
    .max(DESCRIPTION_MAX, `The description can have at most ${DESCRIPTION_MAX} characters.`),
  category: z.enum(CATEGORIES, { error: "Please choose a category." }),
});

export type IdeaInput = z.infer<typeof ideaSchema>;
