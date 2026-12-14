// F5 in a real browser: voting.

import { expect, test, type Page } from "@playwright/test";
import { execSync } from "node:child_process";
import { logIn } from "./helpers";

test.beforeEach(() => {
  execSync("npx prisma db seed", { stdio: "ignore" });
});

/** Click the vote button but stop the request, keeping a copy to replay later. */
async function captureVoteRequest(page: Page) {
  let captured: { headers: Record<string, string>; body: Buffer } | null = null;
  await page.route("**/ideas/1", async (route) => {
    const request = route.request();
    if (request.method() === "POST" && request.headers()["next-action"]) {
      captured = { headers: request.headers(), body: request.postDataBuffer()! };
      return route.abort();
    }
    return route.continue();
  });
  await page.getByRole("button", { name: /^Vote ·/ }).click();
  await expect.poll(() => captured).not.toBeNull();
  await page.unrouteAll();
  const { headers, body } = captured!;
  return () =>
    page.request.post("/ideas/1", {
      headers: { "next-action": headers["next-action"], "content-type": headers["content-type"], origin: "http://localhost:3000" },
      data: body,
    });
}

test("visitor is invited to log in to vote (BR05)", async ({ page }) => {
  await page.goto("/ideas/1");
  await page.getByRole("link", { name: /Log in to vote/ }).click();
  await expect(page).toHaveURL(/\/login\?next=%2Fideas%2F1|\/login\?next=\/ideas\/1/);
});

test("member votes, the count updates everywhere, then removes the vote (BR07)", async ({ page }) => {
  await logIn(page, "admin");
  await page.goto("/ideas/1");
  await page.getByRole("button", { name: "Vote · 2 votes" }).click();
  // Shown at once (optimistic), then enabled again when the server has saved it.
  await expect(page.getByRole("button", { name: "Voted · 3 votes" })).toBeEnabled();

  await page.reload(); // saved on the server, not just on screen
  await expect(page.getByRole("button", { name: "Voted · 3 votes" })).toHaveAttribute("aria-pressed", "true");
  await page.goto("/");
  await expect(page.getByText("3 votes")).toBeVisible(); // the cached feed was refreshed

  await page.goto("/ideas/1");
  await page.getByRole("button", { name: "Voted · 3 votes" }).click();
  await expect(page.getByRole("button", { name: "Vote · 2 votes" })).toBeVisible();
});

test("duplicate voting → at most one vote (BR06)", async ({ page }) => {
  await logIn(page, "admin");
  await page.goto("/ideas/1");
  const sendVote = await captureVoteRequest(page);

  // The same vote, 5 times at the same moment.
  await Promise.all([sendVote(), sendVote(), sendVote(), sendVote(), sendVote()]);

  await page.reload();
  await expect(page.getByRole("button", { name: "Voted · 3 votes" })).toBeVisible(); // 2 + exactly 1
});

test("no voting on an archived idea (BR15)", async ({ page }) => {
  await logIn(page, "admin");
  await page.goto("/ideas/1");
  const sendVote = await captureVoteRequest(page);

  // Archive the idea, then try the vote.
  await page.goto("/admin?status=APPROVED");
  await page.getByRole("listitem").filter({ hasText: "Monthly Hackathon" }).getByRole("button", { name: "Archive" }).click();
  await expect(page.getByText("No ideas here.")).toBeVisible();
  await sendVote();

  // Restore it: the count must still be 2.
  await page.goto("/admin?status=ARCHIVED");
  await page.getByRole("listitem").filter({ hasText: "Monthly Hackathon" }).getByRole("button", { name: "Restore" }).click();
  await expect(page.getByText("No ideas here.")).toBeVisible();
  await page.goto("/ideas/1");
  await expect(page.getByRole("button", { name: "Vote · 2 votes" })).toBeVisible();
});
