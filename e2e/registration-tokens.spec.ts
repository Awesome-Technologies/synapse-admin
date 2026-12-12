import { expect, test } from "./support/fixtures";
import { createRegistrationToken, registrationTokenExists, uniqueName } from "./support/synapse";

test("creates a registration token with the form", async ({ page }) => {
  const token = uniqueName("created");

  await page.goto("/#/registration_tokens/create");
  await page.getByRole("textbox", { name: "Token" }).fill(token);
  await page.getByRole("spinbutton", { name: "Uses allowed" }).fill("3");
  await page.getByRole("button", { name: "Save" }).click();

  await expect.poll(() => registrationTokenExists(token)).toBe(true);
  await page.goto("/#/registration_tokens");
  await expect(page.getByRole("row", { name: new RegExp(`${token}\\s+3`) })).toBeVisible();
});

test("lists a registration token and deletes it", async ({ page }) => {
  const token = uniqueName("doomed");
  await createRegistrationToken(token, 2);

  await page.goto("/#/registration_tokens");
  await page.getByRole("cell", { name: token }).click();
  await page.getByRole("button", { name: "Delete" }).click();
  // Some versions of the dialog ask for a confirmation
  const confirm = page.getByRole("button", { name: "Confirm" });
  if (await confirm.isVisible()) await confirm.click();

  await expect.poll(() => registrationTokenExists(token)).toBe(false);
});
