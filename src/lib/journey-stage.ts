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

/** Progress (0..1) through a pinned stage given the section's top offset in the viewport. */
export function stageProgress(sectionTop: number, sectionHeight: number, viewportHeight: number) {
  const travel = Math.max(1, sectionHeight - viewportHeight);
  return clamp(-sectionTop / travel, 0, 1);
}

/** Viewport query for the horizontal stage: laptop/desktop width and a fine pointer. */
export const HORIZONTAL_QUERY = "(min-width: 1024px) and (pointer: fine)";
