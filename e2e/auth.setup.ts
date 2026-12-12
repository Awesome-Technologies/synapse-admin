import { expect, test as setup } from "@playwright/test";

import path from "node:path";

import { signIn } from "./support/fixtures";

export const STORAGE_STATE = path.join(import.meta.dirname, "..", "playwright", ".auth", "admin.json");

// Signs in once; the other tests start from the stored session instead of repeating the login.
setup("sign in as admin", async ({ page }) => {
  await signIn(page);
  await expect(page.getByRole("heading", { name: "Users" })).toBeVisible();
  await page.context().storageState({ path: STORAGE_STATE });
});
