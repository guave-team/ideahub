// Prisma configuration: where the schema, migrations and seed script live,
// and how to reach the database (read from the secret .env file).
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
    // A temporary scratch database Prisma uses to check migrations (development only).
    shadowDatabaseUrl: process.env["SHADOW_DATABASE_URL"],
  },
});
