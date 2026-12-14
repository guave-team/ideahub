// Better Auth: sign up, log in, log out and sessions (feature F2).
//
// How login works:
// 1. Sign up: the password is hashed (scrypt) and stored in accounts.password.
// 2. Log in: Better Auth checks the password and creates a row in "sessions".
// 3. The browser receives that session's token in an httpOnly cookie
//    (JavaScript in the page can't read it, which protects it from theft).
// 4. On every request, the server reads the cookie to know who you are.

import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { username } from "better-auth/plugins";
import { db } from "@/server/db";

export const auth = betterAuth({
  appName: "IdeaHub",
  database: prismaAdapter(db, { provider: "postgresql" }),

  advanced: {
    // Use the database's own numbers (1, 2, 3…) as IDs, like the PDF's diagram.
    database: { generateId: "serial" },
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true, // log the new member in right after sign-up
  },

  user: {
    // Better Auth's standard field names → our column names.
    fields: { name: "fullName", image: "avatarUrl" },
    additionalFields: {
      // BR02: "input: false" means sign-up requests can never set the role.
      role: { type: "string", input: false, defaultValue: "MEMBER", required: false },
      bio: { type: "string", required: false },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 30, // stay logged in for 30 days
    updateAge: 60 * 60 * 24, // refresh the expiry date once a day
  },

  databaseHooks: {
    user: {
      create: {
        // BR01: every member must have a username.
        before: async (user) => {
          if (!user.username) {
            throw new APIError("BAD_REQUEST", { message: "Username is required" });
          }
        },
      },
    },
  },

  plugins: [
    // Adds the unique "username" (3–30 letters, digits, _ or .) and login by username.
    username({ displayUsername: false }),
    // Lets server code (Server Actions) set login cookies. Must stay last.
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
