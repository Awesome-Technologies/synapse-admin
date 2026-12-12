import { expect, test } from "./support/fixtures";
import { signIn } from "./support/fixtures";
import { HOMESERVER_URL, serverVersion, userId } from "./support/synapse";

test("logs into Synapse and loads the users list", async ({ page }) => {
  await page.goto("/");
  // Not signed in yet, so the app redirects to the login page
  await page.waitForURL("**/login");

  await page.getByLabel("Username").fill("admin");
  await page.locator('input[name="password"]').fill("supersecret");
  await page.getByLabel("Homeserver URL").fill(HOMESERVER_URL);
  // The login form shows the version of the homeserver it talks to
  await expect(page.getByText(await serverVersion())).toBeVisible();

  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Users" })).toBeVisible();
  await expect(page.getByRole("cell", { name: userId("admin") })).toBeVisible();
  await expect(page.getByRole("cell", { name: "admin", exact: true })).toBeVisible();
  // The footer shows the version of Synapse-Admin
  await expect(page.getByRole("contentinfo")).toContainText(/Synapse-Admin\s+\d+\.\d+\.\d+/);
});

test("rejects a wrong password and stays on the login page", async ({ page }) => {
  await signIn(page, { password: "definitely-not-the-password" });

  await expect(page.getByRole("alert").first()).toContainText("Forbidden");
  await expect(page).toHaveURL(/login/);
  await expect(page.getByRole("heading", { name: "Users" })).toBeHidden();
});

test("keeps the session after a reload", async ({ page }) => {
  await signIn(page);
  await expect(page.getByRole("heading", { name: "Users" })).toBeVisible();

  await page.reload();

  await expect(page.getByRole("heading", { name: "Users" })).toBeVisible();
  await expect(page).not.toHaveURL(/login/);
});

test("redirects protected pages to the login while signed out", async ({ page }) => {
  await page.goto("/#/rooms");

  await page.waitForURL("**/login");
  await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeVisible();
});

test("signs out through the profile menu", async ({ page }) => {
  await signIn(page);
  await expect(page.getByRole("heading", { name: "Users" })).toBeVisible();

  await page.getByRole("button", { name: "Profile" }).click();
  await page.getByRole("menuitem", { name: /logout/i }).click();

  await page.waitForURL("**/login");
  // The session is gone: opening a protected page leads back to the login
  await page.goto("/#/users");
  await page.waitForURL("**/login");
});
