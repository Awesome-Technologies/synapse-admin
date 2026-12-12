import type { Page } from "@playwright/test";

import { expect, test } from "./support/fixtures";
import { createUser, getUser, uniqueName, userExists, userId } from "./support/synapse";

const openUser = async (page: Page, id: string) => {
  await page.goto(`/#/users/${encodeURIComponent(id)}`);
  // Wait until the form is filled, otherwise it resets edits made too early
  await expect(page.getByRole("textbox", { name: "User-ID" })).toHaveValue(id);
};

test("finds users with the search field", async ({ page }) => {
  const prefix = uniqueName("search");
  const alice = await createUser({ localpart: `${prefix}-alice`, displayname: "Alice Search" });
  const bob = await createUser({ localpart: `${prefix}-bob`, displayname: "Bob Search" });

  await page.goto("/#/users");
  await page.getByRole("textbox", { name: "Search" }).fill(`${prefix}-alice`);

  await expect(page.getByRole("cell", { name: alice })).toBeVisible();
  await expect(page.getByRole("cell", { name: bob })).toBeHidden();
});

test("creates a user with the form", async ({ page }) => {
  const localpart = uniqueName("created");

  await page.goto("/#/users/create");
  await page.getByRole("textbox", { name: "User-ID" }).fill(localpart);
  await page.getByRole("textbox", { name: "Displayname" }).fill("Created In The UI");
  await page.locator('input[name="password"]').fill("e2e-password-1234");
  await page.getByRole("button", { name: "Save" }).click();

  await expect.poll(() => userExists(userId(localpart))).toBe(true);
  expect(await getUser(userId(localpart))).toMatchObject({ displayname: "Created In The UI", admin: false });
});

test("changes the displayname of a user", async ({ page }) => {
  const id = await createUser({ localpart: uniqueName("rename"), displayname: "Before" });

  await openUser(page, id);
  await page.getByRole("textbox", { name: "Displayname" }).fill("After");
  await page.getByRole("button", { name: "Save" }).click();

  await expect.poll(async () => (await getUser(id)).displayname).toBe("After");
});

test("deactivates a user and finds it under the deactivated filter", async ({ page }) => {
  const localpart = uniqueName("deactivate");
  const id = await createUser({ localpart });

  await openUser(page, id);
  await page.getByRole("switch", { name: "Deactivated" }).check();
  await page.getByRole("button", { name: "Save" }).click();
  await expect.poll(async () => (await getUser(id)).deactivated).toBe(true);

  await page.goto("/#/users");
  await page.getByRole("textbox", { name: "Search" }).fill(localpart);
  await expect(page.getByRole("cell", { name: id })).toBeHidden();
  await page.getByRole("switch", { name: "Show deactivated users" }).check();
  await expect(page.getByRole("cell", { name: id })).toBeVisible();
});

test.describe("user detail tabs", () => {
  for (const tab of ["Email / Phone", "SSO", "Devices", "Connections", "Media", "Rooms", "Pushers"]) {
    test(`opens ${tab}`, async ({ page }) => {
      await openUser(page, userId("admin"));

      await page.getByRole("tab", { name: tab }).click();

      await expect(page.getByRole("tab", { name: tab })).toHaveAttribute("aria-selected", "true");
      await expect(page.getByRole("alert")).toBeHidden();
    });
  }
});
