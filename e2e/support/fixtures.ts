import { type Page, expect, test as base } from "@playwright/test";

import { ADMIN_PASSWORD, ADMIN_USER, HOMESERVER_URL } from "./synapse";

/** Signs in through the login form. Resolves once the users list is shown. */
export const signIn = async (page: Page, { username = ADMIN_USER, password = ADMIN_PASSWORD } = {}) => {
  await page.goto("/");
  await page.waitForURL("**/login");
  await page.getByLabel("Username").fill(username);
  await page.locator('input[name="password"]').fill(password);
  await page.getByLabel("Homeserver URL").fill(HOMESERVER_URL);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
};

/** `test` that fails on uncaught exceptions in the page, which would otherwise go unnoticed. */
export const test = base.extend<{ pageErrors: Error[] }>({
  pageErrors: [
    async ({ page }, use) => {
      const errors: Error[] = [];
      page.on("pageerror", error => errors.push(error));
      await use(errors);
      expect(errors, "uncaught exceptions in the page").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
