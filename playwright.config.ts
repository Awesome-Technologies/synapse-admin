import path from "node:path";

import { defineConfig } from "@playwright/test";

const storageState = path.join(import.meta.dirname, "playwright", ".auth", "admin.json");

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  reporter: process.env.CI
    ? [["github"], ["list"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://127.0.0.1:8080",
    headless: true,
    // Taller than the default 1280x720: at that height the fixed footer covers the Save button of edit forms.
    viewport: { width: 1280, height: 1024 },
    locale: "en-US",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "setup", testMatch: /auth\.setup\.ts/ },
    {
      // Tests that exercise the login itself start without a session.
      name: "anonymous",
      testMatch: /login\.spec\.ts/,
    },
    {
      name: "admin",
      testIgnore: [/login\.spec\.ts/, /auth\.setup\.ts/],
      dependencies: ["setup"],
      use: { storageState },
    },
  ],
});
