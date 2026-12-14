// F6 in a real browser: comments and moderation.

import { expect, test } from "@playwright/test";
import { logIn, resetData } from "./helpers";

test.beforeEach(resetData);

const comment = (page: import("@playwright/test").Page, author: string) =>
  page.getByRole("article", { name: `Comment by @${author}` });

test("visitor reads the discussion but can't take part (BR05)", async ({ page }) => {
  await page.goto("/ideas/1");
  await expect(page.getByText("Great idea!")).toBeVisible();
  await expect(page.getByRole("link", { name: "Log in" }).last()).toBeVisible();
  await expect(page.getByRole("button", { name: "Delete" })).toHaveCount(0);
  await expect(page.getByLabel("Add a comment")).toHaveCount(0);
});

test("member posts a comment", async ({ page }) => {
  await logIn(page, "sara");
  await page.goto("/ideas/1");

  await page.getByRole("button", { name: "Post comment" }).click(); // empty
  await expect(page.getByText("Write at least 2 characters.")).toBeVisible();

  await page.getByLabel("Add a comment").fill("Count me in for the first one!");
  await page.getByRole("button", { name: "Post comment" }).click();
  await expect(page.getByText("Count me in for the first one!")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Discussion (3)" })).toBeVisible();
  await expect(page.getByLabel("Add a comment")).toHaveValue(""); // ready for the next one

  await page.goto("/");
  await expect(page.getByText("3 comments")).toBeVisible(); // cached feed refreshed
});

test("author edits and deletes their own comment; not others' (BR08)", async ({ page }) => {
  await logIn(page, "sara");
  await page.goto("/ideas/1");
  await expect(comment(page, "ahmed").getByRole("button")).toHaveCount(0); // ahmed's: no buttons for sara

  const mine = comment(page, "sara");
  await mine.getByRole("button", { name: "Edit" }).click();
  await mine.getByLabel("Edit your comment").fill("Great idea! I can help with the prizes.");
  await mine.getByRole("button", { name: "Save" }).click();
  await expect(mine.getByText("Great idea! I can help with the prizes.")).toBeVisible();
  await expect(mine.getByText("edited")).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());
  await mine.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("heading", { name: "Discussion (1)" })).toBeVisible();
  await expect(page.getByText("I can help with the prizes")).toHaveCount(0);
});

test("admin can delete anyone's comment (moderation)", async ({ page }) => {
  await logIn(page, "admin");
  await page.goto("/ideas/1");
  await expect(comment(page, "ahmed").getByRole("button", { name: "Edit" })).toHaveCount(0); // admin can't rewrite it
  page.once("dialog", (dialog) => dialog.accept());
  await comment(page, "ahmed").getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("Thank you!")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Discussion (1)" })).toBeVisible();
});
