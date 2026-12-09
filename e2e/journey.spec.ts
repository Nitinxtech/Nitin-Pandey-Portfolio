import { test, expect } from "@playwright/test";
import { contrastRatio } from "./helpers";

const section = "#journey";

test("desktop: a pinned stage moves a wide track sideways while the pencil draws left to right", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "horizontal stage is desktop only");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator(section)).toHaveAttribute("data-layout", "horizontal");

  const top = await page
    .locator(section)
    .evaluate((el) => el.getBoundingClientRect().top + scrollY);
  const height = await page.locator(section).evaluate((el) => el.getBoundingClientRect().height);
  expect(height).toBeGreaterThan(900 * 2);

  // Reach the stage: it pins (the sticky child stays at the top of the viewport).
  await page.evaluate((y) => window.scrollTo(0, y), top + 4);
  await page.waitForTimeout(400);
  const sticky = page.locator(`${section} > div`).first();
  expect(Math.round((await sticky.boundingBox())!.y)).toBe(0);

  const trackX = () =>
    page
      .locator(`${section} > div > div`)
      .first()
      .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
  const x0 = await trackX();

  // Scroll partway through the stage: track moves left, pencil has drawn part of the line.
  await page.evaluate((y) => window.scrollTo(0, y), top + (height - 900) * 0.5);
  await page.waitForTimeout(1200);
  const x1 = await trackX();
  expect(x1).toBeLessThan(x0 - 200);
  expect(Math.round((await sticky.boundingBox())!.y)).toBe(0);

  const drawn = await page
    .locator(`${section} svg path`)
    .first()
    .evaluate((p: SVGPathElement) => {
      const total = p.getTotalLength();
      return 1 - parseFloat(p.getAttribute("stroke-dashoffset") ?? "0") / total;
    });
  expect(drawn).toBeGreaterThan(0.25);
  expect(drawn).toBeLessThan(0.8);

  // Cards alternate above and below the line.
  const cards = page.locator(`${section} button`);
  const lineY = 450;
  const first = await cards.nth(0).boundingBox();
  const second = await cards.nth(1).boundingBox();
  expect(first!.y + first!.height).toBeLessThan(lineY + 30);
  expect(second!.y).toBeGreaterThan(lineY - 30);
});

test("desktop: the resting pencil by My Journey disappears once the stage is reached", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "desktop only");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "networkidle" });
  const pencil = page.getByTestId("rest-pencil");
  await expect(pencil).toBeVisible();
  await expect(pencil).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: /my journey/i }).click();
  await expect(pencil).toHaveCSS("opacity", "0", { timeout: 5000 });
});

test("mobile: the vertical journey is unchanged and has no resting pencil", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator(section)).toHaveAttribute("data-layout", "vertical");
  await expect(page.getByTestId("rest-pencil")).toHaveCount(0);
  const height = await page.locator(section).evaluate((el) => el.getBoundingClientRect().height);
  // Vertical layout: 150 + items * 270 + 130 on narrow screens.
  expect(height).toBeGreaterThan(2000);
});

test("the layout switches on resize without a reload and keeps the reader's place", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "resize behaviour");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator(section)).toHaveAttribute("data-layout", "horizontal");

  const top = await page
    .locator(section)
    .evaluate((el) => el.getBoundingClientRect().top + scrollY);
  const height = await page.locator(section).evaluate((el) => el.getBoundingClientRect().height);
  await page.evaluate((y) => window.scrollTo(0, y), top + (height - 900) * 0.5);
  await page.waitForTimeout(300);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(section)).toHaveAttribute("data-layout", "vertical");
  const mid = await page.evaluate(() => {
    const r = document.getElementById("journey")!.getBoundingClientRect();
    return { scrollY: window.scrollY, topInView: r.top < window.innerHeight && r.bottom > 0 };
  });
  expect(mid.scrollY).toBeGreaterThan(500); // did not jump back to the top
  expect(mid.topInView).toBe(true); // still looking at the journey

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator(section)).toHaveAttribute("data-layout", "horizontal");
  const back = await page.evaluate(() => {
    const r = document.getElementById("journey")!.getBoundingClientRect();
    return { scrollY: window.scrollY, topInView: r.top < window.innerHeight && r.bottom > 0 };
  });
  expect(back.scrollY).toBeGreaterThan(500);
  expect(back.topInView).toBe(true);
});

test("skills modal: centred, above the island, readable headings, solid chips, no scrollbars", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.locator(section).scrollIntoViewIfNeeded();
  // Reveal every card by scrolling through the journey, then open the toolkit.
  const toolkit = page.getByRole("button", { name: /the toolkit/i });
  await page.evaluate(async () => {
    const el = document.getElementById("journey")!;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const end = top + el.getBoundingClientRect().height;
    for (let y = top; y < end; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
  });
  await page.waitForTimeout(900);
  await toolkit.evaluate((el) => (el as HTMLElement).click());

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.waitForTimeout(600); // let the pop-in transition settle

  // Equal margins left and right.
  const box = (await dialog.boundingBox())!;
  const vw = page.viewportSize()!.width;
  expect(Math.abs(box.x - (vw - (box.x + box.width)))).toBeLessThan(2);

  // The overlay (and dialog) sits above the island pill.
  const topmost = await page.evaluate(() => {
    const isl = document.querySelector('[aria-label="Status"]')!.getBoundingClientRect();
    const hit = document.elementFromPoint(isl.x + isl.width / 2, isl.y + isl.height / 2);
    return !!hit && !hit.closest('[aria-label="Status"]');
  });
  expect(topmost).toBe(true);

  // Headings reach 4.5:1 against the card.
  const colors = await dialog
    .locator("h4")
    .first()
    .evaluate((h) => {
      let bg = getComputedStyle(h).backgroundColor;
      let node: HTMLElement | null = h as HTMLElement;
      while (node && (bg === "rgba(0, 0, 0, 0)" || bg === "transparent")) {
        node = node.parentElement;
        if (node) bg = getComputedStyle(node).backgroundColor;
      }
      return { fg: getComputedStyle(h).color, bg };
    });
  expect(contrastRatio(colors.fg, colors.bg)).toBeGreaterThanOrEqual(4.5);

  // Solid chips: 1px border, 6px radius, no gradient/hatch.
  const chip = dialog.locator("i").first();
  await expect(chip).toHaveCSS("border-top-width", "1px");
  await expect(chip).toHaveCSS("border-top-left-radius", "6px");
  await expect(chip).toHaveCSS("background-image", "none");

  // Hover takes the accent colour.
  await chip.hover();
  await expect(chip).toHaveCSS("background-color", "rgb(109, 40, 217)");

  // No visible scrollbars inside.
  await expect(dialog).toHaveCSS("scrollbar-width", "none");
  // No heavy 2px border; soft shadow instead.
  const card = dialog.locator("h2").locator("..");
  await expect(card).toHaveCSS("border-top-width", "0px");
});
