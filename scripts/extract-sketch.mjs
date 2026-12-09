#!/usr/bin/env node
/**
 * Pull a pen-sketch portrait out of a ChatGPT-exported HTML page and save it
 * as `public/sketch.jpg`, so the Sketchbook reveals that drawing instead of
 * the generic fallback figure.
 *
 * Usage:
 *   1. Save the ChatGPT page as chatgpt.html in the project root.
 *   2. Run:  npm run extract-sketch -- chatgpt.html
 *      (or just `npm run extract-sketch` if the file is named chatgpt.html)
 *   3. It writes public/sketch.jpg. Restart the dev server to see it.
 *
 * Ported from the static prototype's extract-sketch.py.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const src = process.argv[2] ?? "chatgpt.html";
const html = readFileSync(resolve(projectRoot, src), "utf-8");

const matches = [...html.matchAll(/data:image\/jpeg;base64,([A-Za-z0-9+/=]+)/g)].map((m) => m[1]);
if (matches.length === 0) {
  console.error(`No embedded JPEG found in ${src}`);
  process.exit(1);
}

const best = matches.reduce((a, b) => (b.length > a.length ? b : a));
const data = Buffer.from(best, "base64");

const publicDir = resolve(projectRoot, "public");
mkdirSync(publicDir, { recursive: true });
const outPath = resolve(publicDir, "sketch.jpg");
writeFileSync(outPath, data);

console.log(
  `Wrote public/sketch.jpg (${data.length} bytes) from the largest of ${matches.length} embedded images.`
);
