"use server";

// Server Actions for a member's ideas (F3). Each one follows the same steps:
// 1. Who is it? (must be logged in, BR05)  2. Is the data valid? (Zod)
// 3. Apply the business rule (service)     4. Refresh caches and redirect.

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ideaSchema } from "@/lib/validation/idea";
import { getSession } from "@/server/session";
import { createIdea, IdeaError, updateIdea, withdrawIdea } from "@/server/ideas/service";

export type IdeaFormState = {
  error?: string;
  fieldErrors?: { title?: string[]; description?: string[]; category?: string[] };
  /** What the user typed, sent back so the form never loses their text. */
  values?: { title: string; description: string; category: string };
} | null;

async function currentUserId(returnTo: string): Promise<number> {
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  return Number(session.user.id);
}

function readForm(formData: FormData) {
  const values = {
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    category: String(formData.get("category") ?? ""),
  };
  return { values, parsed: ideaSchema.safeParse(values) };
}

export async function createIdeaAction(_prev: IdeaFormState, formData: FormData): Promise<IdeaFormState> {
  const userId = await currentUserId("/ideas/new");
  const { values, parsed } = readForm(formData);
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };

  await createIdea(userId, parsed.data);
  // A pending idea isn't public, so the public feed cache doesn't change.
  redirect("/my-ideas?done=submitted");
}

export async function updateIdeaAction(ideaId: number, _prev: IdeaFormState, formData: FormData): Promise<IdeaFormState> {
  const userId = await currentUserId(`/ideas/${ideaId}/edit`);
  const { values, parsed } = readForm(formData);
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };

  try {
    await updateIdea(userId, ideaId, parsed.data);
  } catch (error) {
    if (error instanceof IdeaError) return { error: error.message, values };
    throw error;
  }
  updateTag("ideas"); // an approved idea that is edited leaves the public feed (BR14)
  redirect("/my-ideas?done=updated");
}

export async function withdrawIdeaAction(ideaId: number): Promise<void> {
  const userId = await currentUserId("/my-ideas");
  let effect: "delete" | "archive";
  try {
    effect = await withdrawIdea(userId, ideaId);
  } catch (error) {
    if (error instanceof IdeaError) redirect("/my-ideas?done=error");
    throw error;
  }
  updateTag("ideas");
  redirect(`/my-ideas?done=${effect === "delete" ? "deleted" : "archived"}`);
}
