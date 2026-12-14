import { expect, type Page } from "@playwright/test";

/** Seed users all have this password (see prisma/seed.ts). */
export const DEV_PASSWORD = "password123";

export async function logIn(page: Page, username: string) {
  await page.goto("/login");
  await page.getByLabel("Email or username").fill(username);
  await page.getByLabel("Password").fill(DEV_PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
}
