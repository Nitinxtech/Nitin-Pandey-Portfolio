import { test, expect } from "@playwright/test";

test("the theme switch toggles data-theme and persists it", async ({ page }) => {
  await page.goto("/");
  const initial = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));

  const switchBtn = page.getByRole("switch", { name: /switch between dark and light theme/i });
  await switchBtn.click();

  await expect
    .poll(async () => page.evaluate(() => document.documentElement.getAttribute("data-theme")))
    .not.toBe(initial);

  const stored = await page.evaluate(() => localStorage.getItem("theme"));
  const after = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
  expect(stored).toBe(after);

  // Reloading should keep the chosen theme (no flash back to the other one).
  await page.reload();
  const afterReload = await page.evaluate(() =>
    document.documentElement.getAttribute("data-theme")
  );
  expect(afterReload).toBe(after);
});
