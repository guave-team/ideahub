// Fills the development database with the example records from page 5 of
// IdeaHub_CSCC.pdf, so we have realistic data to build and test with.
//
// Run it with:  npm run db:seed
// WARNING: it first empties every table. It refuses to run in production.

import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

if (process.env.NODE_ENV === "production") {
  throw new Error("Refusing to seed: this script deletes data and is for development only.");
}

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

// Real password hashing arrives with accounts (feature F2). Until then, this
// value can never match any password, so nobody can log in as these users.
const NO_PASSWORD_YET = "!seed-user-no-login";

async function main() {
  // Empty all tables and restart the IDs at 1, so the IDs match the PDF.
  await db.$executeRawUnsafe(
    'TRUNCATE TABLE "comments", "votes", "ideas", "users" RESTART IDENTITY CASCADE',
  );

  const admin = await db.user.create({
    data: { username: "admin", email: "admin@cscc.club", passwordHash: NO_PASSWORD_YET, fullName: "Club Admin", role: "ADMIN" },
  });
  const ahmed = await db.user.create({
    data: { username: "ahmed", email: "ahmed@cscc.club", passwordHash: NO_PASSWORD_YET, fullName: "Ahmed" },
  });
  const sara = await db.user.create({
    data: { username: "sara", email: "sara@cscc.club", passwordHash: NO_PASSWORD_YET, fullName: "Sara" },
  });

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
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
