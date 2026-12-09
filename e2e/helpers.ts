import { expect } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";

/** True when any pixel of the canvas has been painted. */
export async function canvasHasInk(canvas: Locator): Promise<boolean> {
  return canvas.evaluate((el: HTMLCanvasElement) => {
    const ctx = el.getContext("2d")!;
    const data = ctx.getImageData(0, 0, el.width, el.height).data;
    return data.some((v) => v !== 0);
  });
}

/** Drags across empty desk background (clear of the copy text and desk items) to draw a doodle. */
export async function drawOnDesk(page: Page): Promise<Locator> {
  const canvas = page.locator("#desk canvas").first();
  await expect(canvas).toBeVisible();
  const box = await canvas.boundingBox();
  if (!box) throw new Error("desk canvas not found");

  const obstacles = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll(
        "#desk [data-testid='desk-copy'], #desk [role='button'], #desk button, [aria-label='Status'], [data-theme-switch]"
      )
    ).map((el) => el.getBoundingClientRect())
  );
  const isFree = (px: number, py: number, pad = 30) =>
    !obstacles.some(
      (o) => px >= o.left - pad && px <= o.right + pad && py >= o.top - pad && py <= o.bottom + pad
    );

  let found: { x: number; y: number } | null = null;
  outer: for (let fy = 0.1; fy < 0.9 && !found; fy += 0.05) {
    for (let fx = 0.05; fx < 0.9; fx += 0.05) {
      const px = box.x + box.width * fx;
      const py = box.y + box.height * fy;
      if (isFree(px, py)) {
        found = { x: px, y: py };
        break outer;
      }
    }
  }
  if (!found) throw new Error("no free desk background found");

  await page.mouse.move(found.x, found.y);
  await page.mouse.down();
  await page.mouse.move(found.x + 70, found.y + 40, { steps: 10 });
  await page.mouse.up();
  return canvas;
}

/** Current translate of an element (from its computed transform matrix). */
export async function translateOf(el: Locator): Promise<{ x: number; y: number }> {
  return el.evaluate((node) => {
    const m = new DOMMatrix(getComputedStyle(node).transform);
    return { x: m.m41, y: m.m42 };
  });
}

/** WCAG contrast ratio between two "rgb(...)" / "rgba(...)" strings. */
export function contrastRatio(fg: string, bg: string): number {
  const parse = (c: string) => (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
  const lum = ([r, g, b]: number[]) => {
    const f = (v: number) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!);
  };
  const l1 = lum(parse(fg));
  const l2 = lum(parse(bg));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}
