import { test, expect } from "@playwright/test";
import { canvasHasInk, drawOnDesk, translateOf } from "./helpers";

test("dragging the keyboard moves it without booting the terminal", async ({ page }) => {
  await page.goto("/");
  const keyboard = page.getByRole("button", { name: /keyboard/i });
  const box = await keyboard.boundingBox();
  if (!box) throw new Error("keyboard not found");

  const startX = box.x + box.width / 2;
  const startY = box.y + box.height / 2;

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + 60, startY + 40, { steps: 10 });
  await page.mouse.up();

  await expect(keyboard).toHaveCSS("transform", /matrix|translate/);
  // The terminal overlay must stay closed: a drag is never a click.
  expect(await page.evaluate(() => document.body.classList.contains("ins"))).toBe(false);
});

test("clicking the monitor opens the terminal and help prints the command list", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: /switch on the computer/i }).click();

  const input = page.getByLabel("Terminal input");
  await expect(input).toBeVisible({ timeout: 5000 });

  await input.fill("help");
  await input.press("Enter");

  await expect(page.getByText("commands")).toBeVisible();
  await expect(page.getByText("whoami", { exact: true }).first()).toBeVisible();
});

test("the desk pencil layer draws a doodle on drag", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const canvas = page.locator("#desk canvas").first();
  expect(await canvasHasInk(canvas)).toBe(false);
  await drawOnDesk(page);
  expect(await canvasHasInk(canvas)).toBe(true);
});

test("the Draw and Erase buttons are gone", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: /^(✎ )?draw$/i })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^erase$/i })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /reset desk/i })).toBeVisible();
});

test("Reset desk animates dragged items back and clears the doodles", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const keyboard = page.getByRole("button", { name: /keyboard/i });
  const mug = page.getByRole("button", { name: /mug/i });

  for (const item of [keyboard, mug]) {
    const box = await item.boundingBox();
    if (!box) throw new Error("desk item not found");
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 60, y - 30, { steps: 8 });
    await page.mouse.up();
    const moved = await translateOf(item);
    expect(Math.abs(moved.x) + Math.abs(moved.y)).toBeGreaterThan(30);
  }

  const canvas = await drawOnDesk(page);
  expect(await canvasHasInk(canvas)).toBe(true);

  await page.getByRole("button", { name: /reset desk/i }).click();

  for (const item of [keyboard, mug]) {
    await expect
      .poll(async () => {
        const t = await translateOf(item);
        return Math.abs(t.x) + Math.abs(t.y);
      })
      .toBeLessThan(1);
  }
  expect(await canvasHasInk(canvas)).toBe(false);
});

test("hover shows a round four-arrow icon and no rectangle or 'drag me' label", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "hover is a desktop interaction");
  await page.goto("/");
  await expect(page.getByText("drag me")).toHaveCount(0);

  const mouse = page.getByRole("button", { name: /^mouse/i });
  await mouse.hover();
  const icon = mouse.locator("span").last();
  await expect(icon).toHaveCSS("opacity", "1");
  await expect(icon).toHaveCSS("border-radius", "50%");
  await expect(mouse).toHaveCSS("cursor", "grab");
});

test("the mouse is clearly visible on its pad in both themes", async ({ page }) => {
  await page.goto("/");
  for (const theme of ["dark", "light"]) {
    await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
    const mouse = page.getByRole("button", { name: /^mouse/i });
    const box = await mouse.boundingBox();
    expect(box).not.toBeNull();
    // Larger than before (the old mouse was 9em x 14em).
    expect(box!.width).toBeGreaterThanOrEqual(28);
    expect(box!.height).toBeGreaterThanOrEqual(44);
    await expect(mouse).toBeVisible();
  }
});
