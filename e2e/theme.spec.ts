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

test("the switch has no native title tooltip, but a custom one on hover", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  const switchBtn = page.getByRole("switch", { name: /switch between dark and light theme/i });
  await expect(switchBtn).not.toHaveAttribute("title", /.*/);
  expect(await switchBtn.getAttribute("title")).toBeNull();

  test.skip(testInfo.project.name !== "chromium", "hover tooltip is a desktop interaction");
  await switchBtn.hover();
  await expect(page.getByText(/^(Dark|Light) mode$/)).toHaveCSS("opacity", "1");
});

test("light state uses the cream paper track and a warm sun knob", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
  const switchBtn = page.getByRole("switch", { name: /switch between dark and light theme/i });
  // #efe8d6 track with a 1.5px ink border.
  await expect(switchBtn).toHaveCSS("background-color", "rgb(239, 232, 214)");
  // 1.5px is snapped to device pixels, so 1px at DPR 1 and 1.5px+ on hi-DPI screens.
  await expect(switchBtn).toHaveCSS("border-top-width", /^1(\.\d+)?px$/);
  await expect(switchBtn).toHaveCSS("border-top-color", "rgb(27, 28, 31)");
  const sun = switchBtn.locator("svg circle");
  await expect(sun).toHaveCSS("fill", "rgb(245, 185, 66)");
});
