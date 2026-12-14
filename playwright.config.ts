// Playwright: tests that open a real browser and click through the site.
// Run with: npm run test:e2e   (the database must be running: npm run db:start)
// The tests change data, so they re-seed the database first (see global-setup).

import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",
  workers: 1, // one at a time: the tests share one database
  timeout: 60_000,
  expect: { timeout: 10_000 }, // dev mode compiles pages on first visit, which can take a few seconds
  use: {
    baseURL: "http://localhost:3000",
    channel: "msedge", // the Edge browser installed on Windows; no download needed
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true, // use the dev server if it's already running
    timeout: 120_000,
  },
});
