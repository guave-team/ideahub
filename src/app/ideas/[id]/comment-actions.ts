"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { commentSchema } from "@/lib/validation/comment";
import { addComment, deleteComment, editComment } from "@/server/comments/service";
import { IdeaError } from "@/server/ideas/service";
import { getSession, isAdmin } from "@/server/session";

export type CommentFormState = { ok?: boolean; error?: string; content?: string; sentAt?: number } | null;

const idSchema = z.number().int().positive();

/** Shared steps: logged in? (BR05) valid id? valid text? then run, refresh caches. */
async function run(
  id: number,
  formData: FormData | null,
  task: (user: { id: number; isAdmin: boolean }, id: number, content: string) => Promise<void>,
): Promise<CommentFormState> {
  const session = await getSession();
  if (!session) return { error: "Log in to take part in the discussion." };
  if (!idSchema.safeParse(id).success) return { error: "Invalid request." };

  const content = String(formData?.get("content") ?? "");
  if (formData) {
    const parsed = commentSchema.safeParse({ content });
    if (!parsed.success) return { error: z.flattenError(parsed.error).fieldErrors.content?.[0], content };
  }

  try {
    await task({ id: Number(session.user.id), isAdmin: isAdmin(session.user) }, id, content.trim());
  } catch (error) {
    if (error instanceof IdeaError) return { error: error.message, content };
    throw error;
  }
  updateTag("ideas"); // the discussion and comment counts are cached
  return { ok: true, sentAt: Date.now() };
}

export async function addCommentAction(ideaId: number, _prev: CommentFormState, formData: FormData) {
  return run(ideaId, formData, (user, id, content) => addComment(user.id, id, content));
}

export async function editCommentAction(commentId: number, _prev: CommentFormState, formData: FormData) {
  return run(commentId, formData, (user, id, content) => editComment(user.id, id, content));
}

export async function deleteCommentAction(commentId: number) {
  return run(commentId, null, (user, id) => deleteComment(user, id));
}
