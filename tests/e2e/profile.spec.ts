// F8 in a real browser: profile and profile picture.

import { expect, test } from "@playwright/test";
import { logIn, resetData } from "./helpers";

test.beforeEach(resetData);

// A real 1×1 pixel PNG image.
const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

test("visitor is sent to login for /profile", async ({ page }) => {
  await page.goto("/profile");
  await expect(page).toHaveURL(/\/login\?next=%2Fprofile/);
});

test("member edits name and bio; the public profile shows them, never the email", async ({ page }) => {
  await logIn(page, "ahmed");
  await page.goto("/profile");
  await page.getByLabel("Full name").fill("Ahmed Benali");
  await page.getByLabel("Bio").fill("Computer science student. I love hackathons.");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText("Profile saved.")).toBeVisible();

  // From the feed: author link → public profile
  await page.goto("/");
  await page.getByRole("link", { name: "@ahmed", exact: true }).click();
  await expect(page).toHaveURL(/\/u\/ahmed/);
  await expect(page.getByRole("heading", { name: "Ahmed Benali" })).toBeVisible();
  await expect(page.getByText("I love hackathons.")).toBeVisible();
  await expect(page.getByText("1 published idea")).toBeVisible(); // Tech Podcast is rejected: not shown
  await expect(page.getByText("ahmed@cscc.club")).toHaveCount(0);
});

test("username must be unique (BR01); a new username works for login", async ({ page, browser }) => {
  await logIn(page, "sara");
  await page.goto("/profile");
  await page.getByLabel("Username").fill("Ahmed");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText("This username is already taken.")).toBeVisible();

  await page.getByLabel("Username").fill("Sara_Dev");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText("Profile saved.")).toBeVisible();
  await expect(page.getByLabel("Username")).toHaveValue("sara_dev"); // stored in lowercase

  const fresh = await (await browser.newContext()).newPage();
  await logIn(fresh, "sara_dev");
});

test("member uploads a picture; fake and too-large files are refused", async ({ page }) => {
  await logIn(page, "sara");
  await page.goto("/profile");
  const picker = page.getByLabel("Profile picture");
  const upload = page.getByRole("button", { name: "Upload" });

  // A text file pretending to be a PNG
  await picker.setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.from("not really an image") });
  await upload.click();
  await expect(page.getByText("Please use a JPEG, PNG or WebP picture.")).toBeVisible();

  // Too big (2.5 MB, even though it starts like a real PNG)
  const big = Buffer.concat([TINY_PNG, Buffer.alloc(2.5 * 1024 * 1024)]);
  await picker.setInputFiles({ name: "big.png", mimeType: "image/png", buffer: big });
  await upload.click();
  await expect(page.getByText("The picture must be 2 MB or smaller.")).toBeVisible();

  // A real picture
  await picker.setInputFiles({ name: "me.png", mimeType: "image/png", buffer: TINY_PNG });
  await upload.click();
  await expect(page.getByText("Picture updated.")).toBeVisible();
  await expect(page.getByRole("img", { name: "Sara's profile picture" }).first()).toBeVisible();

  // It is served, and it's in the header
  const src = await page.getByRole("img", { name: "Sara's profile picture" }).first().getAttribute("src");
  expect((await page.request.get(src!)).status()).toBe(200);
  await page.goto("/");
  await expect(page.getByRole("banner").getByRole("img", { name: "Sara's profile picture" })).toBeVisible();

  // Remove it
  await page.goto("/profile");
  await page.getByRole("button", { name: "Remove picture" }).click();
  await expect(page.getByText("Picture removed.")).toBeVisible();
  await expect(page.getByRole("img", { name: "Sara's profile picture" })).toHaveCount(0);
});
