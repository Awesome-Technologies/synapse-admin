import type { Page } from "@playwright/test";

import { expect, test } from "./support/fixtures";
import { createRoom, isInRoomDirectory, roomExists, uniqueName, userId } from "./support/synapse";

const openRoom = (page: Page, roomId: string) => page.goto(`/#/rooms/${encodeURIComponent(roomId)}/show`);

// Searches the list and waits until the table only shows the match (header row plus one row)
const searchRooms = async (page: Page, name: string) => {
  await page.getByRole("textbox", { name: "Search" }).fill(name);
  await expect(page.getByRole("row")).toHaveCount(2);
};

test("lists a room and shows its details", async ({ page }) => {
  const name = uniqueName("Listed Room ");
  const alias = uniqueName("listed");
  const roomId = await createRoom({ name, alias });

  await page.goto("/#/rooms");
  await searchRooms(page, name);
  await page.getByRole("cell", { name }).click();

  await expect(page).toHaveURL(new RegExp(encodeURIComponent(roomId).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  await expect(page.getByText(roomId)).toBeVisible();
  await expect(page.getByText(`#${alias}:localhost`)).toBeVisible();
  await expect(page.getByRole("link", { name: userId("admin") })).toBeVisible();
});

test.describe("room detail tabs", () => {
  for (const tab of ["Basic", "Details", "Members", "Permissions", "State events", "Forward Extremities"]) {
    test(`opens ${tab}`, async ({ page }) => {
      const roomId = await createRoom({ name: uniqueName("Tabs Room ") });
      await openRoom(page, roomId);

      await page.getByRole("tab", { name: tab }).click();

      await expect(page.getByRole("tab", { name: tab })).toHaveAttribute("aria-selected", "true");
      await expect(page.getByRole("alert")).toBeHidden();
    });
  }
});

test("publishes a room in the room directory", async ({ page }) => {
  const name = uniqueName("Directory Room ");
  const roomId = await createRoom({ name });
  expect(await isInRoomDirectory(roomId)).toBe(false);

  await page.goto("/#/rooms");
  await searchRooms(page, name);
  await page
    .getByRole("row", { name: new RegExp(name) })
    .getByRole("checkbox")
    .check();
  await expect(page.getByText("1 item selected")).toBeVisible();
  await page.getByRole("button", { name: "Publish in room directory" }).click();

  await expect.poll(() => isInRoomDirectory(roomId)).toBe(true);
  await page.goto("/#/room_directory");
  await expect(page.getByRole("cell", { name })).toBeVisible();
});

test("deletes a room", async ({ page }) => {
  const roomId = await createRoom({ name: uniqueName("Doomed Room ") });

  await openRoom(page, roomId);
  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Confirm" }).click();

  await expect.poll(() => roomExists(roomId)).toBe(false);
});
