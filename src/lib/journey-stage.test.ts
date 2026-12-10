import { describe, expect, it } from "vitest";
import { buildScribble, buildStageLayout, stageProgress } from "./journey-stage";

describe("buildScribble", () => {
  const layout = buildStageLayout(1440, 900, 7);
  const scribble = buildScribble(layout.points);

  it("loops back on itself (x moves backwards somewhere) and still ends at the last point", () => {
    const xs = [...scribble.d.matchAll(/[ML]([\d.-]+),/g)].map((m) => Number(m[1]));
    expect(xs.some((x, i) => i > 0 && x < xs[i - 1]! - 1)).toBe(true);
    const end = layout.points.at(-1)!;
    expect(Math.abs(xs.at(-1)! - end[0])).toBeLessThan(1);
  });

  it("gives an increasing length threshold for every item", () => {
    expect(scribble.thresholds).toHaveLength(7);
    expect([...scribble.thresholds].sort((a, b) => a - b)).toEqual(scribble.thresholds);
  });
});

describe("buildStageLayout", () => {
  const layout = buildStageLayout(1440, 900, 7);

  it("places items strictly left to right with a leading and trailing point", () => {
    expect(layout.points).toHaveLength(9);
    const xs = layout.points.map(([x]) => x);
    expect([...xs].sort((a, b) => a - b)).toEqual(xs);
  });

  it("pins one viewport and scrolls exactly the sideways distance", () => {
    expect(layout.scrollDistance).toBe(layout.trackWidth - 1440);
    expect(layout.sectionHeight).toBe(900 + layout.scrollDistance);
    expect(layout.trackWidth).toBeGreaterThan(1440);
  });

  it("alternates the node height around the centre line so cards can sit above and below", () => {
    const [, y0, y1] = [layout.points[0], layout.points[1]![1], layout.points[2]![1]];
    expect(y0).not.toBe(y1);
    expect(Math.abs(y0 - 450)).toBeCloseTo(Math.abs(y1 - 450), 5);
  });

  it("builds a path that starts at the first point and ends at the last", () => {
    expect(layout.d.startsWith(`M${layout.points[0]![0]},${layout.points[0]![1]}`)).toBe(true);
    expect(layout.d.endsWith(`${layout.points.at(-1)![0]},${layout.points.at(-1)![1]}`)).toBe(true);
  });

  it("flags short viewports as compact", () => {
    expect(buildStageLayout(1280, 640, 7).compact).toBe(true);
    expect(layout.compact).toBe(false);
  });

  it("keeps cards narrower than twice the spacing so same-row cards never touch", () => {
    expect(layout.cardWidth).toBeLessThan(layout.spacing * 2);
  });
});

describe("stageProgress", () => {
  it("is 0 before the stage pins, 1 once it ends, and linear between", () => {
    expect(stageProgress(300, 3000, 900)).toBe(0);
    expect(stageProgress(0, 3000, 900)).toBe(0);
    expect(stageProgress(-1050, 3000, 900)).toBeCloseTo(0.5, 5);
    expect(stageProgress(-2100, 3000, 900)).toBe(1);
    expect(stageProgress(-5000, 3000, 900)).toBe(1);
  });
});
