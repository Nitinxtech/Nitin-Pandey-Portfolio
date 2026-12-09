import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const outDir = "screenshots";
mkdirSync(outDir, { recursive: true });

const viewports = [
  { name: "390", width: 390, height: 844 },
  { name: "820", width: 820, height: 1180 },
  { name: "1440", width: 1440, height: 900 },
];

const browser = await chromium.launch();
for (const vp of viewports) {
  for (const theme of ["dark", "light"]) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
    await page.evaluate((t) => {
      document.documentElement.setAttribute("data-theme", t);
      localStorage.setItem("theme", t);
    }, theme);
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${outDir}/desk-${vp.name}-${theme}.png` });

    // Scroll to prologue/journey
    await page.evaluate(() => document.getElementById("call")?.scrollIntoView());
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${outDir}/prologue-${vp.name}-${theme}.png` });

    await page.evaluate(() => document.getElementById("journey")?.scrollIntoView());
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${outDir}/journey-${vp.name}-${theme}.png` });

    await page.evaluate(() => document.getElementById("contact")?.scrollIntoView());
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${outDir}/contact-${vp.name}-${theme}.png` });

    await page.evaluate(() => document.getElementById("footer")?.scrollIntoView());
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${outDir}/footer-${vp.name}-${theme}.png` });

    await page.close();
  }
}

// Terminal open screenshot (desktop only)
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /switch on the computer/i }).click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${outDir}/terminal-1440-dark.png` });
  await page.close();
}

await browser.close();
console.log("done");
