import { expect, type Page } from "@playwright/test";
import { execSync } from "node:child_process";

/** Seed users all have this password (see prisma/seed.ts). */
export const DEV_PASSWORD = "password123";

const BASE_URL = "http://localhost:3000";

/**
 * Put back the PDF's example data. The seed writes to the database directly
 * (around the app), so we also clear the app's cache of public pages.
 */
export async function resetData() {
  execSync("npx prisma db seed", { stdio: "ignore" });
  const res = await fetch(`${BASE_URL}/api/test/reset-cache`, { method: "POST" });
  if (!res.ok) throw new Error(`Cache reset failed: ${res.status}`);
}

export async function logIn(page: Page, username: string) {
  await page.goto("/login");
  await page.getByLabel("Email or username").fill(username);
  await page.getByLabel("Password").fill(DEV_PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
}
