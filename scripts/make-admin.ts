// Gives (or removes) the admin role. There is no "sign up as admin" on the
// website on purpose: only someone with the database password can run this.
//
//   npm run make-admin -- <username>            → the member becomes an admin
//   npm run make-admin -- <username> --remove   → the admin becomes a member again
//
// The person must first create a normal account on the website.
// It uses DATABASE_URL from .env (or from the terminal, e.g. for the online database).

import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const [username, flag] = process.argv.slice(2);
const remove = flag === "--remove";

if (!username || (flag && !remove)) {
  console.error("Usage: npm run make-admin -- <username> [--remove]");
  process.exit(1);
}

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const user = await db.user.findUnique({ where: { username: username.toLowerCase() } });
  if (!user) {
    throw new Error(`No user "@${username}". They must sign up on the website first.`);
  }

  const newRole = remove ? "MEMBER" : "ADMIN";
  if (user.role === newRole) {
    console.log(`@${user.username} is already ${newRole}. Nothing to do.`);
    return;
  }

  // Never leave the club without any admin: nobody could review ideas.
  if (remove && (await db.user.count({ where: { role: "ADMIN" } })) <= 1) {
    throw new Error(`@${user.username} is the last admin. Make someone else admin first.`);
  }

  await db.user.update({ where: { id: user.id }, data: { role: newRole } });
  console.log(`Done: @${user.username} is now ${newRole}.`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
