// F9 in a real browser: losing the connection never loses the user's work.

import { expect, test } from "@playwright/test";
import { logIn, resetData } from "./helpers";

test.beforeEach(resetData);

const OFFLINE = "You seem to be offline. Your text is safe";

test("the offline banner appears and disappears with the connection", async ({ page, context }) => {
  await page.goto("/");
  await expect(page.getByText("You're offline.")).toHaveCount(0);
  await context.setOffline(true);
  await expect(page.getByText("You're offline.")).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText("You're offline.")).toHaveCount(0);
});

test("proposing an idea while offline keeps the text; it works once back online", async ({ page, context }) => {
  await logIn(page, "sara");
  await page.goto("/ideas/new");
  await page.getByLabel("Title").fill("Arduino workshop");
  await page.getByRole("combobox", { name: "Category" }).selectOption("EVENT");
  await page.getByLabel("Description").fill("Hands-on evening to build a first Arduino project together.");

  await context.setOffline(true);
  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByText(OFFLINE)).toBeVisible();
  await expect(page.getByLabel("Title")).toHaveValue("Arduino workshop");
  await expect(page.getByLabel("Description")).toHaveValue("Hands-on evening to build a first Arduino project together.");
  await expect(page.getByRole("combobox", { name: "Category" })).toHaveValue("EVENT");

  await context.setOffline(false);
  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByText("Your idea was submitted.")).toBeVisible();
});

test("commenting and voting while offline: clear message, nothing lost or miscounted", async ({ page, context }) => {
  await logIn(page, "admin");
  await page.goto("/ideas/1");
  await page.getByLabel("Add a comment").fill("Let's do it in the big room.");

  await context.setOffline(true);
  await page.getByRole("button", { name: "Post comment" }).click();
  await expect(page.getByText(OFFLINE)).toBeVisible();
  await expect(page.getByLabel("Add a comment")).toHaveValue("Let's do it in the big room.");

  await page.getByRole("button", { name: "Vote · 2 votes" }).click();
  await expect(page.getByText(OFFLINE).last()).toBeVisible();
  await expect(page.getByRole("button", { name: "Vote · 2 votes" })).toBeVisible(); // back to the real count

  await context.setOffline(false);
  await page.getByRole("button", { name: "Post comment" }).click();
  await expect(page.getByRole("heading", { name: "Discussion (3)" })).toBeVisible();
});
