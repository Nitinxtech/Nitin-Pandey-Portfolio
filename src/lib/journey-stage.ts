export interface StageLayout {
  viewportWidth: number;
  viewportHeight: number;
  /** Total width of the sideways-moving track. */
  trackWidth: number;
  /** How far the track travels sideways, in px (and so how far the page scrolls). */
  scrollDistance: number;
  /** Height of the whole section: one pinned viewport plus the scroll distance. */
  sectionHeight: number;
  spacing: number;
  cardWidth: number;
  /** Short viewports hide card body text so cards never collide with the line. */
  compact: boolean;
  /** One point per journey item, between a leading and a trailing point. */
  points: [number, number][];
  /** Smooth path through all points, left to right. */
  d: string;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Lays out the pinned, left-to-right journey stage. Vertical page scroll moves
 * the track sideways while the pencil draws the line; cards alternate above
 * and below it. Pure function so it can be unit tested.
 */
export function buildStageLayout(
  viewportWidth: number,
  viewportHeight: number,
  itemCount: number
): StageLayout {
  const spacing = clamp(viewportWidth * 0.34, 380, 520);
  const cardWidth = clamp(spacing * 0.86, 320, 400);
  const startX = viewportWidth * 0.05;
  const firstItemX = viewportWidth * 0.3;
  const lastItemX = firstItemX + (itemCount - 1) * spacing;
  const trackWidth = Math.round(lastItemX + viewportWidth * 0.55);
  const endX = trackWidth - viewportWidth * 0.05;

  const lineY = viewportHeight * 0.5;
  const amp = clamp(viewportHeight * 0.025, 10, 24);

  const points: [number, number][] = [[startX, lineY]];
  for (let i = 0; i < itemCount; i++) {
    points.push([firstItemX + i * spacing, lineY + (i % 2 ? amp : -amp)]);
  }
  points.push([endX, lineY]);

  let d = `M${points[0]![0]},${points[0]![1]}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const h = (b[0] - a[0]) * 0.5;
    d += ` C${a[0] + h},${a[1]} ${b[0] - h},${b[1]} ${b[0]},${b[1]}`;
  }

  const scrollDistance = Math.max(0, trackWidth - viewportWidth);
  return {
    viewportWidth,
    viewportHeight,
    trackWidth,
    scrollDistance,
    sectionHeight: Math.round(viewportHeight + scrollDistance),
    spacing,
    cardWidth,
    compact: viewportHeight < 740,
    points,
    d,
  };
}

/**
 * Turns the stage's smooth line into a flowing line with one loop-the-loop
 * between each pair of milestones. Returns the polyline path and, for each
 * interior point, how far along it that point is reached.
 */
export function buildScribble(
  points: [number, number][],
  { radius = 36, from = 0.34, to = 0.66 } = {}
): { d: string; thresholds: number[] } {
  const base: { x: number; y: number; f: number; seg: number }[] = [];
  const targets = points.slice(1, -1).map(([x]) => x);
  const hitAt: number[] = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const h = (b[0] - a[0]) * 0.5;
    const steps = Math.max(8, Math.ceil(Math.abs(b[0] - a[0]) / 2));
    for (let k = i === 1 ? 0 : 1; k <= steps; k++) {
      const t = k / steps;
      const u = 1 - t;
      const x =
        u ** 3 * a[0] + 3 * u * u * t * (a[0] + h) + 3 * u * t * t * (b[0] - h) + t ** 3 * b[0];
      const y = u ** 3 * a[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t ** 3 * b[1];
      base.push({ x, y, f: t, seg: i });
    }
  }

  let d = "";
  let length = 0;
  let last: [number, number] | null = null;
  let target = 0;
  base.forEach((p) => {
    // One loop-the-loop per stretch, alternating up and down, like a paper plane's trail.
    let x = p.x;
    let y = p.y;
    if (p.f > from && p.f < to) {
      const phi = ((p.f - from) / (to - from)) * Math.PI * 2;
      x += radius * Math.sin(phi);
      y -= (p.seg % 2 ? 1 : -1) * radius * (1 - Math.cos(phi));
    }
    if (last) length += Math.hypot(x - last[0], y - last[1]);
    last = [x, y];
    d += `${d ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
    while (target < targets.length && p.x >= targets[target]!) hitAt[target++] = length;
  });
  return { d, thresholds: hitAt };
}

/** Progress (0..1) through a pinned stage given the section's top offset in the viewport. */
export function stageProgress(sectionTop: number, sectionHeight: number, viewportHeight: number) {
  const travel = Math.max(1, sectionHeight - viewportHeight);
  return clamp(-sectionTop / travel, 0, 1);
}

/** Viewport query for the horizontal stage: laptop/desktop width and a fine pointer. */
export const HORIZONTAL_QUERY = "(min-width: 1024px) and (pointer: fine)";
