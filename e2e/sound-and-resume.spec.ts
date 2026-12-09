import { test, expect } from "@playwright/test";

test("the audio context is running after the first gesture", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  // Nothing has created the context yet: scrolling is not a gesture.
  await page.mouse.wheel(0, 300);
  expect(await page.evaluate(() => document.documentElement.dataset.audio)).not.toBe("running");

  // First pointerdown anywhere on the page unlocks it.
  await page.mouse.click(5, 5);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.audio), { timeout: 5000 })
    .toBe("running");
});

test("a keydown also unlocks the audio context", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.audio), { timeout: 5000 })
    .toBe("running");
});

test("shows 'tap to enable sound' in the journey while audio is still locked", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.getElementById("journey")!.scrollIntoView());
  await page.waitForTimeout(500);
  await expect(page.getByRole("button", { name: /tap to enable sound/i })).toBeVisible();
  // Its pointerdown unlocks audio, which removes the hint before the click event lands.
  const hint = await page.getByRole("button", { name: /tap to enable sound/i }).boundingBox();
  await page.mouse.click(hint!.x + hint!.width / 2, hint!.y + hint!.height / 2);
  await expect(page.getByRole("button", { name: /tap to enable sound/i })).toHaveCount(0);
});

test("terminal: resume says it is not available yet, contact shows the phone number", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: /switch on the computer/i }).click();
  const input = page.getByLabel("Terminal input");
  await expect(input).toBeVisible({ timeout: 5000 });

  await input.fill("resume");
  await input.press("Enter");
  await expect(page.getByText(/resume\.pdf is not available yet/i)).toBeVisible();

  await input.fill("contact");
  await input.press("Enter");
  await expect(page.getByLabel("Terminal").getByText("+91 9971457889")).toBeVisible();
});

test("footer: phone number and a non-broken resume state; phone is not in the metadata", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "+91 9971457889" })).toHaveCount(1);
  await expect(page.getByText(/resume · coming soon/i)).toBeVisible();
  await expect(page.locator('a[href="/resume.pdf"]')).toHaveCount(0);
  const headHasPhone = await page.evaluate(() => document.head.innerHTML.includes("9971457889"));
  expect(headHasPhone).toBe(false);
});
