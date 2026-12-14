// Profiles (F8): a member edits their own name, username, bio and picture.

import { Prisma } from "@/generated/prisma/client";
import { db } from "@/server/db";
import type { ProfileInput } from "@/lib/validation/profile";
import { deleteAvatar, saveAvatar } from "@/server/storage";

export class ProfileError extends Error {
  constructor(message: string, public field?: "username") {
    super(message);
  }
}

export async function getProfileForEdit(userId: number) {
  return db.user.findUnique({
    where: { id: userId },
    select: { username: true, email: true, fullName: true, bio: true, avatarUrl: true },
  });
}

export async function updateProfile(userId: number, input: ProfileInput) {
  try {
    await db.user.update({
      where: { id: userId },
      data: { fullName: input.fullName, username: input.username, bio: input.bio || null },
    });
  } catch (error) {
    // BR01: the database refuses a username that is already taken (unique rule).
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new ProfileError("This username is already taken.", "username");
    }
    throw error;
  }
}

/** Saves the new picture, then removes the old one. */
export async function changeAvatar(userId: number, file: File) {
  const previous = await db.user.findUnique({ where: { id: userId }, select: { avatarUrl: true } });
  const url = await saveAvatar(userId, file);
  await db.user.update({ where: { id: userId }, data: { avatarUrl: url } });
  await deleteAvatar(previous?.avatarUrl ?? null);
}

export async function removeAvatar(userId: number) {
  const previous = await db.user.findUnique({ where: { id: userId }, select: { avatarUrl: true } });
  await db.user.update({ where: { id: userId }, data: { avatarUrl: null } });
  await deleteAvatar(previous?.avatarUrl ?? null);
}
