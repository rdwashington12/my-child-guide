import { mkdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

test("capture completed primary screens", async ({ page }, testInfo) => {
  mkdirSync("output/playwright", { recursive: true });
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole("button", { name: "Explore the demo" }).click();
  await expect(page.getByRole("heading", { name: /Good morning/ })).toBeVisible();

  if (testInfo.project.name === "desktop") {
    await page.screenshot({ path: "output/playwright/today-desktop.png", fullPage: true });
    await page.getByRole("navigation", { name: "Primary navigation" }).getByRole("button", { name: "Insights" }).click();
    await page.screenshot({ path: "output/playwright/insights-desktop.png", fullPage: true });
    await page.getByRole("navigation", { name: "Primary navigation" }).getByRole("button", { name: "Today" }).click();
    await page.getByRole("button", { name: /Support Me Now/ }).click();
    await expect(page.getByRole("heading", { name: /Support Milo right now/ })).toBeVisible();
    await page.screenshot({ path: "output/playwright/support-now-desktop.png" });
  } else {
    await page.screenshot({ path: "output/playwright/today-mobile.png", fullPage: true });
    await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("button", { name: "Plan" }).click();
    await page.screenshot({ path: "output/playwright/plan-mobile.png", fullPage: true });
  }
});
