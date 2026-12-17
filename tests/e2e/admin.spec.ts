// F4 in a real browser: the admin dashboard.

import { expect, test } from "@playwright/test";
import { logIn, resetData } from "./helpers";

// Each test starts from the PDF's example data.
test.beforeEach(resetData);

test("member tries the admin page → access denied (BR09)", async ({ page }) => {
  await logIn(page, "sara");
  await expect(page.getByRole("link", { name: /^Admin/ })).toHaveCount(0);
  await expect(page.getByText("waiting for your review")).toHaveCount(0);
  await page.goto("/admin");
  await expect(page.getByText("Access denied")).toBeVisible();
  await expect(page.getByRole("button", { name: "Approve" })).toHaveCount(0);
});

test("admin approves a pending idea → it appears in the feed", async ({ page }) => {
  await logIn(page, "admin");
  // The admin is told that ideas wait for review: in the header and on the home page
  await expect(page.getByRole("link", { name: "Admin 1 waiting for review" })).toBeVisible();
  await expect(page.getByText("1 idea waiting for your review")).toBeVisible();
  await page.getByRole("link", { name: /^Admin/ }).click();
  const card = page.getByRole("listitem").filter({ hasText: "Linux Workshop" });
  await card.getByRole("button", { name: "Approve" }).click();
  await expect(page.getByText("Nothing to review.")).toBeVisible();

  await page.goto("/");
  await expect(page.getByRole("link", { name: "Linux Workshop" })).toBeVisible();
  await expect(page.getByText("waiting for your review")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Admin", exact: true })).toBeVisible();
});

test("admin must give a reason to reject (BR12); the author sees it", async ({ page, browser }) => {
  await logIn(page, "admin");
  await page.goto("/admin");
  const card = page.getByRole("listitem").filter({ hasText: "Linux Workshop" });
  await card.getByRole("button", { name: "Reject…" }).click();
  await card.getByRole("button", { name: "Confirm rejection" }).click();
  await expect(card.getByText("Please explain the reason in at least 10 characters.")).toBeVisible();

  await card.getByLabel(/Reason for rejection/).fill("We already have a Linux session planned this month.");
  await card.getByRole("button", { name: "Confirm rejection" }).click();
  await expect(page.getByText("Nothing to review.")).toBeVisible();

  const sara = await (await browser.newContext()).newPage();
  await logIn(sara, "sara");
  await sara.goto("/my-ideas");
  await expect(sara.getByText("We already have a Linux session planned this month.")).toBeVisible();
});

test("admin pins an approved idea, then archives and restores it (BR10, BR11, BR15)", async ({ page }) => {
  await logIn(page, "admin");
  await page.goto("/admin?status=APPROVED");
  const card = page.getByRole("listitem").filter({ hasText: "Monthly Hackathon" });

  await card.getByRole("button", { name: "Pin" }).click();
  await expect(card.getByText("Pinned", { exact: true })).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Ideas from the CSCC community" }).getByRole("listitem").first().getByText("Pinned", { exact: true })).toBeVisible();

  await page.goto("/admin?status=APPROVED");
  await card.getByRole("button", { name: "Archive" }).click();
  await expect(page.getByText("No ideas here.")).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("Monthly Hackathon")).toHaveCount(0);

  await page.goto("/admin?status=ARCHIVED");
  const archived = page.getByRole("listitem").filter({ hasText: "Monthly Hackathon" });
  await expect(archived.getByText("Pinned", { exact: true })).toHaveCount(0); // archiving removed the pin
  await archived.getByRole("button", { name: "Restore" }).click();
  await expect(page.getByText("No ideas here.")).toBeVisible(); // it left the Archived tab
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Monthly Hackathon" })).toBeVisible();
});

test("a member replaying the admin's 'Approve' request is refused (BR09)", async ({ page, browser }) => {
  // 1. As admin, click Approve but stop the request before it reaches the server,
  //    keeping a copy of it (like an attacker who saw it in the browser's dev tools).
  await logIn(page, "admin");
  await page.goto("/admin");
  let captured: { headers: Record<string, string>; body: Buffer } | null = null;
  await page.route("**/admin**", async (route) => {
    const request = route.request();
    if (request.method() === "POST" && request.headers()["next-action"]) {
      captured = { headers: request.headers(), body: request.postDataBuffer()! };
      return route.abort();
    }
    return route.continue();
  });
  await page.getByRole("listitem").filter({ hasText: "Linux Workshop" }).getByRole("button", { name: "Approve" }).click();
  await expect.poll(() => captured).not.toBeNull();

  // 2. Send the exact same request with Sara's (member) login cookie.
  const sara = await browser.newContext();
  await logIn(await sara.newPage(), "sara");
  const { headers, body } = captured!;
  await sara.request.post("/admin", {
    headers: { "next-action": headers["next-action"], "content-type": headers["content-type"], origin: "http://localhost:3000" },
    data: body,
  });

  // 3. The idea must still be pending: not in the public feed.
  await page.unrouteAll();
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Ideas from/ })).toBeVisible();
  await expect(page.getByText("Linux Workshop")).toHaveCount(0);
});
