/**
 * Pure, DOM-free pieces of the pencil-sketch engine so they can be unit
 * tested. The canvas-dependent parts (turning an <img> into a graphite
 * source, and the pencil-drawing animation) live in
 * `components/Sketchbook/sketch-engine.ts`.
 */

/** [x, y, alpha, lineWidth, connectToPrevious] */
export type ScribblePoint = [number, number, number, number, 0 | 1];

/**
 * Generates the pencil's scribble path: two passes of short back-and-forth
 * strokes across a grid, ordered so the strokes nearest the portrait's
 * centre are drawn first (like a human sketching a face).
 */
export function generateScribblePath(
  width: number,
  height: number,
  rng: () => number = Math.random
): ScribblePoint[] {
  if (width <= 0 || height <= 0) return [];

  const cols = 6;
  const rows = Math.max(6, Math.round((6 * height) / width));
  const cellWidth = width / cols;
  const cellHeight = height / rows;
  const points: ScribblePoint[] = [];
  const centerX = width * 0.5;
  const centerY = height * 0.42;

  for (let pass = 0; pass < 2; pass++) {
    const cells: { x: number; y: number; d: number }[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c + 0.5) * cellWidth;
        const y = (r + 0.5) * cellHeight;
        const d =
          Math.hypot((x - centerX) / width, (y - centerY) / height) + rng() * (pass ? 0.35 : 0.2);
        cells.push({ x, y, d });
      }
    }
    cells.sort((a, b) => a.d - b.d);

    const angle = ((pass ? -38 : 34) * Math.PI) / 180;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const px = -dy;
    const py = dx;
    const strokeLength = Math.max(cellWidth, cellHeight) * 1.3;
    const strokesPerCell = 5;
    const alpha = pass ? 0.7 : 0.5;
    const lineWidth = cellHeight * 0.52;

    for (const cell of cells) {
      for (let s = 0; s < strokesPerCell; s++) {
        const off =
          (s - (strokesPerCell - 1) / 2) * cellHeight * 0.24 + (rng() - 0.5) * cellHeight * 0.08;
        const jitter = (rng() - 0.5) * cellWidth * 0.25;
        const dir = s % 2 ? -1 : 1;

        points.push([
          cell.x + px * off + dx * strokeLength * 0.5 * dir + jitter,
          cell.y + py * off + dy * strokeLength * 0.5 * dir,
          alpha,
          lineWidth,
          s === 0 ? 0 : 1,
        ]);
        points.push([
          cell.x + px * off - dx * strokeLength * 0.5 * dir - jitter,
          cell.y + py * off - dy * strokeLength * 0.5 * dir,
          alpha,
          lineWidth,
          1,
        ]);
      }
    }
  }

  return points;
}

/** Fast box blur used to build the graphite "paper tooth" shading. */
export function boxBlur(a: Float32Array, w: number, h: number, r: number): Float32Array {
  const temp = new Float32Array(a.length);
  const out = new Float32Array(a.length);
  const d = 2 * r + 1;
  const clamp = (v: number, max: number) => (v < 0 ? 0 : v > max ? max : v);

  for (let y = 0; y < h; y++) {
    let sum = 0;
    for (let k = -r; k <= r; k++) sum += a[y * w + clamp(k, w - 1)];
    for (let x = 0; x < w; x++) {
      temp[y * w + x] = sum / d;
      sum += a[y * w + clamp(x + r + 1, w - 1)] - a[y * w + clamp(x - r, w - 1)];
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let k = -r; k <= r; k++) sum += temp[clamp(k, h - 1) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = sum / d;
      sum += temp[clamp(y + r + 1, h - 1) * w + x] - temp[clamp(y - r, h - 1) * w + x];
    }
  }
  return out;
}
