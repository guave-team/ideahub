"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { profileSchema } from "@/lib/validation/profile";
import { changeAvatar, ProfileError, removeAvatar, updateProfile } from "@/server/profile/service";
import { requireUser } from "@/server/session";
import { UploadError } from "@/server/storage";

export type ProfileFormState = {
  ok?: string;
  error?: string;
  fieldErrors?: { fullName?: string[]; username?: string[]; bio?: string[] };
  values?: { fullName: string; username: string; bio: string };
} | null;

export async function updateProfileAction(_prev: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
  const user = await requireUser("/profile");
  const values = {
    fullName: String(formData.get("fullName") ?? ""),
    username: String(formData.get("username") ?? ""),
    bio: String(formData.get("bio") ?? ""),
  };
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };

  try {
    await updateProfile(Number(user.id), parsed.data);
  } catch (error) {
    if (error instanceof ProfileError) {
      return error.field ? { fieldErrors: { [error.field]: [error.message] }, values } : { error: error.message, values };
    }
    throw error;
  }
  updateTag("ideas"); // names appear on cached public pages (feed, ideas, profiles)
  return { ok: "Profile saved.", values: { ...parsed.data, bio: parsed.data.bio } };
}

export type AvatarState = { ok?: string; error?: string } | null;

export async function uploadAvatarAction(_prev: AvatarState, formData: FormData): Promise<AvatarState> {
  const user = await requireUser("/profile");
  const file = formData.get("avatar");
  if (!(file instanceof File)) return { error: "Please choose a picture." };
  try {
    await changeAvatar(Number(user.id), file);
  } catch (error) {
    if (error instanceof UploadError) return { error: error.message };
    throw error;
  }
  updateTag("ideas");
  return { ok: "Picture updated." };
}

export async function removeAvatarAction(): Promise<AvatarState> {
  const user = await requireUser("/profile");
  await removeAvatar(Number(user.id));
  updateTag("ideas");
  return { ok: "Picture removed." };
}
