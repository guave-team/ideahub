// F7 in a real browser: search, category filter, sorting.

import { expect, test } from "@playwright/test";
import { logIn, resetData } from "./helpers";

test.beforeEach(resetData);

const titles = (page: import("@playwright/test").Page) => page.getByRole("listitem").getByRole("heading").or(
  page.locator("li [data-slot=card-title]"),
);

test("visitor searches for a pending idea → not visible (BR04)", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Search ideas").fill("Linux"); // "Linux Workshop" is pending
  await expect(page).toHaveURL(/q=Linux/);
  await expect(page.getByText("No ideas match your search.")).toBeVisible();
  await expect(page.getByText("Linux Workshop")).toHaveCount(0);

  await page.goto("/?q=podcast"); // rejected idea, by URL
  await expect(page.getByText("No ideas match your search.")).toBeVisible();
});

test("search matches title or description, ignoring upper/lower case", async ({ page }) => {
  await page.goto("/");
  const box = page.getByLabel("Search ideas");
  await box.pressSequentially("HACK", { delay: 40 }); // typed like a person
  await expect(page).toHaveURL(/q=HACK$/); // first search ran after the pause
  await box.pressSequentially("ATHON", { delay: 40 }); // keep typing
  await expect(page).toHaveURL(/q=HACKATHON/);
  await expect(box).toHaveValue("HACKATHON"); // nothing typed was lost
  await expect(box).toBeFocused(); // and the box kept the focus
  await expect(page.getByText("1 idea found for “HACKATHON”")).toBeVisible();

  await page.getByRole("link", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(box).toHaveValue("");

  await page.goto("/?q=practise"); // a word only in the description
  await expect(page.getByRole("link", { name: "Monthly Hackathon" })).toBeVisible();
});

test("category filter and popular sort, pinned first (BR11)", async ({ page }) => {
  // Approve the two other ideas so there is something to sort.
  await logIn(page, "admin");
  await page.goto("/admin");
  await page.getByRole("listitem").filter({ hasText: "Linux Workshop" }).getByRole("button", { name: "Approve" }).click();
  await expect(page.getByText("Nothing to review.")).toBeVisible();

  // Linux Workshop: 0 votes but newer → first in "Recent"; Hackathon: 2 votes → first in "Popular".
  await page.goto("/");
  await expect(titles(page).first()).toHaveText("Linux Workshop");
  await page.getByRole("link", { name: "Popular" }).click();
  await expect(page).toHaveURL(/sort=popular/);
  await expect(titles(page).first()).toHaveText("Monthly Hackathon");

  // Category: both are Events; Project shows nothing.
  await page.getByRole("navigation", { name: "Filter by category" }).getByRole("link", { name: "Project" }).click();
  await expect(page).toHaveURL(/category=PROJECT/);
  await expect(page).toHaveURL(/sort=popular/); // the sort is kept
  await expect(page.getByText("No ideas match your search.")).toBeVisible();

  // Pinned beats popular.
  await page.goto("/admin?status=APPROVED");
  await page.getByRole("listitem").filter({ hasText: "Linux Workshop" }).getByRole("button", { name: "Pin" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Linux Workshop" }).getByRole("button", { name: "Unpin" })).toBeVisible();
  await page.goto("/?sort=popular");
  await expect(titles(page).first()).toHaveText("Linux Workshop");
});

test("bad URL values fall back safely", async ({ page }) => {
  await page.goto("/?category=HACKING&sort=random&page=-5");
  await expect(page.getByRole("link", { name: "Monthly Hackathon" })).toBeVisible();
});
