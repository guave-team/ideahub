// F1–F3 in a real browser: feed, accounts, propose an idea, My Ideas.

import { expect, test } from "@playwright/test";
import { execSync } from "node:child_process";
import { logIn } from "./helpers";

// These tests build on each other, starting from the PDF's example data.
test.beforeAll(() => {
  execSync("npx prisma db seed", { stdio: "ignore" });
});

test("visitor sees only approved ideas (BR04)", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Monthly Hackathon" })).toBeVisible();
  await expect(page.getByText("Linux Workshop")).toHaveCount(0); // pending
  await expect(page.getByText("Tech Podcast")).toHaveCount(0); // rejected

  await page.goto("/ideas/2"); // the pending idea, by direct link
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

test("visitor is sent to login before proposing (BR05)", async ({ page }) => {
  await page.goto("/ideas/new");
  await expect(page).toHaveURL(/\/login\?next=%2Fideas%2Fnew/);
});

test("visitor signs up and is logged in", async ({ page }) => {
  const name = `member_${Date.now().toString().slice(-6)}`;
  await page.goto("/signup");
  await page.getByLabel("Username").fill(name);
  await page.getByLabel("Email").fill(`${name}@example.com`);
  await page.getByLabel("Password").fill("a-good-password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText(`@${name}`)).toBeVisible();
});

test("member submits an idea → My Ideas shows it as pending (BR03)", async ({ page }) => {
  await logIn(page, "sara");
  await page.getByRole("link", { name: "Propose" }).click();

  // Invalid form: errors shown, typed text kept
  await page.getByLabel("Title").fill("Hi");
  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByText("The title needs at least 5 characters.")).toBeVisible();
  await expect(page.getByText("Please choose a category.")).toBeVisible();
  await expect(page.getByLabel("Title")).toHaveValue("Hi");

  await page.getByLabel("Title").fill("Cybersecurity CTF Night");
  await page.getByLabel("Category").selectOption("EVENT");
  await page.getByLabel("Description").fill("An evening capture-the-flag competition for all levels, in teams of three.");
  await page.getByRole("button", { name: "Submit for review" }).click();

  await expect(page).toHaveURL(/\/my-ideas/);
  await expect(page.getByText("Your idea was submitted.")).toBeVisible();
  const card = page.getByRole("listitem").filter({ hasText: "Cybersecurity CTF Night" });
  await expect(card.getByText("Pending review")).toBeVisible();

  // Not public yet
  await page.goto("/");
  await expect(page.getByText("Cybersecurity CTF Night")).toHaveCount(0);
});

test("rejected idea shows its reason; edit & resubmit → pending (BR12, BR14)", async ({ page }) => {
  await logIn(page, "ahmed");
  await page.goto("/my-ideas");
  const card = page.getByRole("listitem").filter({ hasText: "Tech Podcast" });
  await expect(card.getByText("Reason for rejection")).toBeVisible();

  await card.getByRole("link", { name: "Edit & resubmit" }).click();
  await page.getByLabel("Title").fill("Tech Podcast with borrowed equipment");
  await page.getByRole("button", { name: "Save and resubmit" }).click();

  await expect(page.getByText("Your changes were saved.")).toBeVisible();
  const updated = page.getByRole("listitem").filter({ hasText: "Tech Podcast with borrowed equipment" });
  await expect(updated.getByText("Pending review")).toBeVisible();
  await expect(updated.getByText("Reason for rejection")).toHaveCount(0);
});

test("member can't edit someone else's idea (BR08)", async ({ page }) => {
  await logIn(page, "sara");
  await page.goto("/ideas/1/edit"); // ahmed's idea
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

test("withdrawing an approved idea archives it and removes it from the feed", async ({ page }) => {
  await logIn(page, "ahmed");
  await page.goto("/my-ideas");
  page.once("dialog", (dialog) => dialog.accept()); // the "Are you sure?" question
  const card = page.getByRole("listitem").filter({ hasText: "Monthly Hackathon" });
  await card.getByRole("button", { name: "Withdraw" }).click();

  await expect(page.getByText("Your idea was withdrawn and archived.")).toBeVisible();
  await expect(card.getByText("Archived")).toBeVisible();

  await page.goto("/");
  await expect(page.getByText("No ideas have been published yet.")).toBeVisible();
});
