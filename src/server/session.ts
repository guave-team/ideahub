// Helpers to know who is making the current request.

import { io } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/server/auth";

/**
 * The logged-in user's session, or null for a visitor.
 * React's cache() makes several calls during one request hit the database once.
 */
export const getSession = cache(async () => {
  const requestHeaders = await headers();
  // Better Auth reads the current time (is the session expired?). io() tells
  // Next.js this is per-request work, never part of a prerendered page.
  await io();
  return auth.api.getSession({ headers: requestHeaders });
});

/** For pages and actions that need a member (BR05): sends visitors to /login. */
export async function requireUser(returnTo = "/") {
  const session = await getSession();
  if (!session) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  return session.user;
}

export function isAdmin(user: { role?: string | null }): boolean {
  return user.role === "ADMIN";
}

/** For admin actions (BR09): visitors go to /login, members get an error. */
export async function requireAdmin(returnTo = "/admin") {
  const user = await requireUser(returnTo);
  if (!isAdmin(user)) throw new Error("Access denied: admins only.");
  return user;
}
