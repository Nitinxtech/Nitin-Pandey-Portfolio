export interface JourneyPathLayout {
  width: number;
  height: number;
  mobile: boolean;
  /** One point per journey item, plus a leading and trailing point. */
  points: [number, number][];
  /** Smoothed cubic-bezier "d" attribute connecting all of `points`. */
  d: string;
}

/**
 * Lays out the zig-zag path the pencil travels down through the journey
 * items, and builds a smooth SVG path through it. Ported from the static
 * prototype's `build()`.
 */
export function buildJourneyPath(width: number, itemCount: number): JourneyPathLayout {
  const mobile = width < 700;
  const gap = mobile ? 270 : 340;
  const height = 150 + itemCount * gap + 130;

  const points: [number, number][] = [[mobile ? 26 : width * 0.5, 0]];
  for (let i = 0; i < itemCount; i++) {
    const x = mobile ? (i % 2 ? 36 : 16) : width * (i % 2 ? 0.78 : 0.22);
    points.push([x, 130 + i * gap]);
  }
  points.push([mobile ? 26 : width * 0.5, height - 24]);

  let d = `M${points[0]![0]},${points[0]![1]}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const h = (b[1] - a[1]) * 0.5;
    d += ` C${a[0]},${a[1] + h} ${b[0]},${b[1] - h} ${b[0]},${b[1]}`;
  }

  return { width, height, mobile, points, d };
}
