/**
 * Visual QA: screenshots every section at 390 / 820 / 1440 px in both themes,
 * plus the desk hover state, the toolkit modal, the terminal and the theme
 * switch tooltip. Run against a running server: `npm run start` then
 * `node scripts/screenshot.mjs`. Output goes to ./screenshots (git-ignored).
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = "screenshots";
mkdirSync(out, { recursive: true });

const viewports = [
  { name: "390", width: 390, height: 844 },
  { name: "820", width: 820, height: 1180 },
  { name: "1440", width: 1440, height: 900 },
];

const browser = await chromium.launch();

async function open(vp, theme) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  await ctx.addInitScript((t) => localStorage.setItem("theme", t), theme);
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  await page.waitForTimeout(1700); // let the "ready" balloon pop in
  return { ctx, page };
}

async function scrollTo(page, selector, fraction = 0) {
  await page.evaluate(
    ([sel, f]) => {
      const el = document.querySelector(sel);
      const r = el.getBoundingClientRect();
      const top = r.top + window.scrollY;
      const travel = Math.max(0, r.height - window.innerHeight);
      window.scrollTo(0, top + travel * f);
    },
    [selector, fraction]
  );
  await page.waitForTimeout(1400);
}

for (const vp of viewports) {
  for (const theme of ["dark", "light"]) {
    const { ctx, page } = await open(vp, theme);
    const tag = `${vp.name}-${theme}`;
    await page.screenshot({ path: `${out}/desk-${tag}.png` });

    // Hover on the mouse (desktop-ish widths).
    if (vp.width >= 820) {
      await page.getByRole("button", { name: /^mouse/i }).hover();
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${out}/hover-${tag}.png` });
      await page.mouse.move(2, 400);
    }

    await scrollTo(page, "#call");
    await page.screenshot({ path: `${out}/prologue-${tag}.png` });
    for (const f of [0.02, 0.5, 1]) {
      await scrollTo(page, "#journey", f);
      await page.screenshot({ path: `${out}/journey-${Math.round(f * 100)}-${tag}.png` });
    }

    await page.getByRole("button", { name: /the toolkit/i }).evaluate((el) => el.click());
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/toolkit-${tag}.png` });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);

    await scrollTo(page, "#contact");
    await page.screenshot({ path: `${out}/contact-${tag}.png` });
    await scrollTo(page, "#footer");
    await page.screenshot({ path: `${out}/footer-${tag}.png` });
    await ctx.close();
  }
}

for (const theme of ["dark", "light"]) {
  const { ctx, page } = await open(viewports[2], theme);
  await page.locator("[data-theme-switch]").hover();
  await page.waitForTimeout(400);
  await page.screenshot({
    path: `${out}/switch-${theme}.png`,
    clip: { x: 1240, y: 0, width: 200, height: 80 },
  });
  await page.getByRole("button", { name: /switch on the computer/i }).click();
  await page.waitForTimeout(2800);
  await page.screenshot({ path: `${out}/terminal-1440-${theme}.png` });
  await ctx.close();
}

await browser.close();
console.log("screenshots written to", out);
