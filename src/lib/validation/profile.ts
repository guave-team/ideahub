import { z } from "zod";

export const BIO_MAX = 500;

export const profileSchema = z.object({
  fullName: z.string().trim().min(1, "Please enter your name.").max(100, "At most 100 characters."),
  // Same rules as sign-up (Better Auth's username plugin): 3–30 letters, digits, _ or .
  username: z
    .string()
    .trim()
    .min(3, "At least 3 characters.")
    .max(30, "At most 30 characters.")
    .regex(/^[a-zA-Z0-9_.]+$/, "Only letters, digits, _ and . are allowed.")
    .transform((u) => u.toLowerCase()),
  bio: z.string().trim().max(BIO_MAX, `At most ${BIO_MAX} characters.`),
});

export type ProfileInput = z.infer<typeof profileSchema>;
