import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => { localStorage.clear(); });
  await page.reload();
});

test("parent can enter demo, save a quick log, and open the support plan", async ({ page }) => {
  await page.getByRole("button", { name: "Explore the demo" }).click();
  await expect(page.getByRole("heading", { name: /Good morning/ })).toBeVisible();
  await page.getByRole("button", { name: /Quick log/ }).first().click();
  await page.getByRole("button", { name: "Mood", exact: true }).click();
  await page.getByRole("button", { name: "Content", exact: true }).click();
  await page.getByRole("button", { name: "Save log" }).click();
  await expect(page.getByRole("status")).toContainText("Mood was added");
  await page.getByRole("button", { name: /Support Me Now/ }).click();
  await expect(page.getByRole("heading", { name: /Support Milo right now/ })).toBeVisible();
  await expect(page.getByText("Saved for offline use")).toBeVisible();
});

test("parent can create a visual routine", async ({ page }) => {
  await page.getByRole("button", { name: "Explore the demo" }).click();
  const navigation = page.viewportSize()!.width <= 640
    ? page.getByRole("navigation", { name: "Mobile navigation" })
    : page.getByRole("navigation", { name: "Primary navigation" });
  await navigation.getByRole("button", { name: "Plan", exact: true }).click();
  await page.getByRole("button", { name: /New routine/ }).click();
  await page.getByLabel("Routine name").fill("Leaving home");
  await page.getByLabel("When").fill("Before school");
  await page.getByLabel("Steps").fill("Put on shoes\nChoose headphones\nGet in the car");
  await page.getByRole("button", { name: "Create routine" }).click();
  await expect(page.getByText("Leaving home")).toBeVisible();
});
