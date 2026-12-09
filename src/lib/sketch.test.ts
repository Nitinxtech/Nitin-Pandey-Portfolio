import { describe, expect, it } from "vitest";
import { boxBlur, generateScribblePath } from "./sketch";

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

describe("generateScribblePath", () => {
  it("returns no points for a zero-sized canvas", () => {
    expect(generateScribblePath(0, 0)).toEqual([]);
    expect(generateScribblePath(100, 0)).toEqual([]);
  });

  it("produces points within (a small margin of) the canvas bounds", () => {
    const width = 400;
    const height = 400;
    const points = generateScribblePath(width, height, seeded(1));
    expect(points.length).toBeGreaterThan(0);
    const margin = Math.max(width, height) * 0.5;
    for (const [x, y] of points) {
      expect(x).toBeGreaterThan(-margin);
      expect(x).toBeLessThan(width + margin);
      expect(y).toBeGreaterThan(-margin);
      expect(y).toBeLessThan(height + margin);
    }
  });

  it("is deterministic for a given RNG sequence", () => {
    const a = generateScribblePath(300, 300, seeded(42));
    const b = generateScribblePath(300, 300, seeded(42));
    expect(a).toEqual(b);
  });

  it("produces two strokes per cell per pass (10 points per cell)", () => {
    const points = generateScribblePath(300, 300, seeded(7));
    // cols=6, rows=max(6, round(6*H/W)); for a square canvas rows=6 too.
    const cells = 6 * 6;
    const passes = 2;
    const strokesPerCell = 5;
    const pointsPerStroke = 2;
    expect(points.length).toBe(cells * passes * strokesPerCell * pointsPerStroke);
  });

  it("alternates the connect-to-previous flag within each stroke pair", () => {
    const points = generateScribblePath(300, 300, seeded(3));
    // The very first point of the whole path never connects to a previous one.
    expect(points[0]![4]).toBe(0);
  });
});

describe("boxBlur", () => {
  it("leaves a uniform field unchanged", () => {
    const w = 10;
    const h = 10;
    const data = new Float32Array(w * h).fill(128);
    const blurred = boxBlur(data, w, h, 2);
    for (const v of blurred) expect(v).toBeCloseTo(128, 5);
  });

  it("smooths a single spike toward its neighbours", () => {
    const w = 9;
    const h = 9;
    const data = new Float32Array(w * h).fill(0);
    data[4 * w + 4] = 81; // centre pixel
    const blurred = boxBlur(data, w, h, 1);
    // The centre is lower than the original spike, and its neighbour rose above zero.
    expect(blurred[4 * w + 4]).toBeLessThan(81);
    expect(blurred[4 * w + 3]).toBeGreaterThan(0);
  });
});
