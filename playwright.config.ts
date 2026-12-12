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
