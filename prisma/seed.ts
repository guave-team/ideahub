// Fills the development database with the example records from page 5 of
// IdeaHub_CSCC.pdf, so we have realistic data to build and test with.
//
// Run it with:  npm run db:seed
// WARNING: it first empties every table. It refuses to run in production.

import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { PrismaClient } from "../src/generated/prisma/client";

if (process.env.NODE_ENV === "production") {
  throw new Error("Refusing to seed: this script deletes data and is for development only.");
}

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

// Every example user gets this password, for local testing only.
const DEV_PASSWORD = "password123";

async function main() {
  // Empty all tables and restart the IDs at 1, so the IDs match the PDF.
  await db.$executeRawUnsafe(
    'TRUNCATE TABLE "comments", "votes", "ideas", "sessions", "accounts", "verifications", "users" RESTART IDENTITY CASCADE',
  );

  // Same hashing as real sign-ups (Better Auth's scrypt), stored in "accounts".
  const passwordHash = await hashPassword(DEV_PASSWORD);
  const createUser = async (username: string, fullName: string, role: "ADMIN" | "MEMBER" = "MEMBER") => {
    const user = await db.user.create({ data: { username, email: `${username}@cscc.club`, fullName, role } });
    // Better Auth finds the password row by accountId = the user's id (as text).
    await db.account.create({
      data: { userId: user.id, providerId: "credential", accountId: String(user.id), password: passwordHash },
    });
    return user;
  };

  const admin = await createUser("admin", "Club Admin", "ADMIN");
  const ahmed = await createUser("ahmed", "Ahmed");
  const sara = await createUser("sara", "Sara");

  const hackathon = await db.idea.create({
    data: {
      userId: ahmed.id,
      title: "Monthly Hackathon",
      description: "Organize a coding hackathon every month so members can practise and build together.",
      category: "EVENT",
      status: "APPROVED",
      publishedAt: new Date(),
    },
  });
  await db.idea.create({
    data: {
      userId: sara.id,
      title: "Linux Workshop",
      description: "A hands-on workshop to learn the Linux command line.",
      category: "EVENT",
      // status is not given, so it gets the default: PENDING (BR03)
    },
  });
  await db.idea.create({
    data: {
      userId: ahmed.id,
      title: "Tech Podcast",
      description: "Start a club podcast about technology news.",
      category: "PROJECT",
      status: "REJECTED",
      rejectionReason: "The club does not have recording equipment yet.",
    },
  });

  await db.vote.createMany({
    data: [
      { userId: ahmed.id, ideaId: hackathon.id },
      { userId: sara.id, ideaId: hackathon.id },
    ],
  });

  await db.comment.create({ data: { userId: sara.id, ideaId: hackathon.id, content: "Great idea!" } });
  await db.comment.create({ data: { userId: ahmed.id, ideaId: hackathon.id, content: "Thank you!" } });

  console.log(`Seeded: 3 users (admin id ${admin.id}), 3 ideas, 2 votes, 2 comments.`);
  console.log(`Log in as admin, ahmed or sara with the password "${DEV_PASSWORD}".`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
