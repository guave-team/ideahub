"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { getSession } from "@/server/session";
import { IdeaError } from "@/server/ideas/service";
import { setVote } from "@/server/votes/service";

export type VoteResult = { ok: true; count: number } | { ok: false; error: string };

const voteSchema = z.object({ ideaId: z.number().int().positive(), voted: z.boolean() });

export async function voteAction(ideaId: number, voted: boolean): Promise<VoteResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Log in to vote." }; // BR05

  const parsed = voteSchema.safeParse({ ideaId, voted });
  if (!parsed.success) return { ok: false, error: "Invalid request." };

  try {
    const count = await setVote(Number(session.user.id), parsed.data.ideaId, parsed.data.voted);
    updateTag("ideas"); // vote counts are shown in the cached feed and idea page
    return { ok: true, count };
  } catch (error) {
    if (error instanceof IdeaError) return { ok: false, error: error.message };
    throw error;
  }
}
