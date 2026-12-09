import { test, expect } from "@playwright/test";

test("home loads with the desk and the visitor's name", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Nitin");
  await expect(page.getByRole("button", { name: /boot the terminal/i })).toBeVisible();
});
