import { expect, test } from "./support/fixtures";

test("switches the interface language", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("menuitem", { name: "Rooms", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "English" }).click();
  await page
    .getByRole("option", { name: "Deutsch" })
    .or(page.getByRole("menuitem", { name: "Deutsch" }))
    .click();

  await expect(page.getByRole("menuitem", { name: "Räume", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Benutzer", level: 6 })).toBeVisible();
});

test("toggles between light and dark mode", async ({ page }) => {
  await page.goto("/");
  const background = () => page.locator("body").evaluate(body => getComputedStyle(body).backgroundColor);
  const before = await background();

  await page.getByRole("button", { name: "Toggle light/dark mode" }).click();

  await expect.poll(background).not.toBe(before);
});
