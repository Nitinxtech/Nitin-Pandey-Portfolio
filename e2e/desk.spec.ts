import { test, expect } from "@playwright/test";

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
  // The terminal overlay must stay closed — a drag is never a click.
  await expect(page.locator("#journey")).toHaveCount(1); // sanity: page still on desk, not scrolled away unexpectedly
  const terminalVisible = await page.evaluate(() => document.body.classList.contains("ins"));
  expect(terminalVisible).toBe(false);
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
  await expect(canvas).toBeVisible();
  const box = await canvas.boundingBox();
  if (!box) throw new Error("desk canvas not found");
  expect(box.width).toBeGreaterThan(300);

  const before = await canvas.evaluate((el: HTMLCanvasElement) => {
    const ctx = el.getContext("2d")!;
    const data = ctx.getImageData(0, 0, el.width, el.height).data;
    return data.some((v) => v !== 0);
  });
  expect(before).toBe(false);

  // Pick a point that is inside the canvas but outside every interactive
  // element layered on top of it (copy text, the draggable desk parts),
  // so the drag really reaches the doodle layer.
  const obstacles = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll("#desk [data-testid='desk-copy'], #desk [role='button']")
    ).map((el) => el.getBoundingClientRect())
  );
  function isFree(px: number, py: number) {
    return !obstacles.some((o) => px >= o.left && px <= o.right && py >= o.top && py <= o.bottom);
  }
  let x = box.x + box.width * 0.5;
  let y = box.y + box.height * 0.08;
  if (!isFree(x, y)) {
    // Fall back to scanning a coarse grid for any free point.
    outer: for (let fy = 0.02; fy < 1; fy += 0.04) {
      for (let fx = 0.02; fx < 1; fx += 0.04) {
        const px = box.x + box.width * fx;
        const py = box.y + box.height * fy;
        if (isFree(px, py)) {
          x = px;
          y = py;
          break outer;
        }
      }
    }
  }

  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 80, y + 50, { steps: 10 });
  await page.mouse.up();

  const after = await canvas.evaluate((el: HTMLCanvasElement) => {
    const ctx = el.getContext("2d")!;
    const data = ctx.getImageData(0, 0, el.width, el.height).data;
    return data.some((v) => v !== 0);
  });
  expect(after).toBe(true);
});
