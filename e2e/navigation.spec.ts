import { expect, test } from "./support/fixtures";

// Every entry of the main menu with the title of the page it opens.
const pages = [
  { menu: "Users", path: "users" },
  { menu: "Rooms", path: "rooms" },
  { menu: "Users' media", path: "user_media_statistics" },
  { menu: "Reported events", path: "reports" },
  { menu: "Room directory", path: "room_directory" },
  { menu: "Federation", path: "destinations" },
  { menu: "Registration tokens", path: "registration_tokens" },
];

test.describe("main menu", () => {
  for (const { menu, path } of pages) {
    test(`opens ${menu}`, async ({ page }) => {
      await page.goto("/");
      await page.getByRole("menuitem", { name: menu, exact: true }).click();

      await expect(page).toHaveURL(new RegExp(`#/${path}`));
      await expect(page.getByRole("heading", { name: menu, level: 6 })).toBeVisible();
      // Either a list or an empty state ("No ... yet." or "No ... found using the current filters."), never an error
      await expect(page.getByRole("table").or(page.getByText(`No ${menu}`))).toBeVisible();
      await expect(page.getByRole("alert")).toBeHidden();
    });
  }
});
