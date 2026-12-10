"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { journey } from "@/data/content";
import { useJourneyStatus } from "@/contexts/JourneyStatusContext";
import { useJourneyProgress } from "@/hooks/useJourneyProgress";
import { buildScribble, buildStageLayout } from "@/lib/journey-stage";
import { PencilIcon } from "@/components/icons/PencilIcon";
import { Card } from "./Card";
import type { JourneyLayoutProps } from "./JourneyVertical";
import styles from "./Journey.module.css";

/**
 * Desktop journey: a pinned (sticky) full-height stage. Vertical scrolling
 * moves a wide track sideways while the graphite pencil draws the line from
 * left to right, with cards alternating above and below it.
 */
export function JourneyHorizontal({ onOpen }: JourneyLayoutProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const pencilRef = useRef<HTMLDivElement>(null);
  const { setStatus } = useJourneyStatus();
  const [viewport, setViewport] = useState({ w: 1440, h: 900 });
  const [length, setLength] = useState(0);

  const layout = useMemo(
    () => buildStageLayout(viewport.w, viewport.h, journey.length),
    [viewport.w, viewport.h]
  );

  const scribble = useMemo(() => buildScribble(layout.points), [layout]);
  const thresholds = scribble.thresholds;

  useEffect(() => {
    const update = () =>
      setViewport((v) =>
        v.w === window.innerWidth && v.h === window.innerHeight
          ? v
          : { w: window.innerWidth, h: window.innerHeight }
      );
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    const path = pathRef.current;
    if (path) setLength(path.getTotalLength());
  }, [scribble]);

  const { cur } = useJourneyProgress({ containerRef: sectionRef, length, mode: "stage" });

  const revealLead = layout.cardWidth * 0.55;
  // The first card sits right beside the pencil's starting point, so it is
  // shown as soon as the stage is reached instead of leaving an empty stage.
  const onFlags = useMemo(
    () => thresholds.map((t, i) => i === 0 || cur >= t - revealLead),
    [thresholds, cur, revealLead]
  );
  const activeIndex = useMemo(() => {
    let last = -1;
    onFlags.forEach((on, i) => {
      if (on) last = i;
    });
    return last;
  }, [onFlags]);

  useEffect(() => {
    const percent = length > 0 ? (cur / length) * 100 : 0;
    const label = activeIndex >= 0 ? journey[activeIndex]!.title : "";
    setStatus({ index: activeIndex, label, percent });
  }, [activeIndex, cur, length, setStatus]);

  // The pencil lives in track space, so it moves with the track and the line it draws.
  useLayoutEffect(() => {
    const path = pathRef.current;
    const pencil = pencilRef.current;
    if (!path || !pencil || length <= 0) return;
    const p = path.getPointAtLength(Math.min(cur, length));
    const q = path.getPointAtLength(Math.min(cur + 6, length));
    pencil.style.transform = `translate(${p.x}px, ${p.y}px)`;
    // The pencil leans into the direction it is drawing, so loops feel hand-made.
    const lean =
      Math.max(-1, Math.min(1, (q.y - p.y) / 6)) * 22 +
      Math.max(-1, Math.min(1, (q.x - p.x) / 6)) * -6;
    pencil.style.setProperty("--lean", `${lean.toFixed(1)}deg`);
  }, [cur, length]);

  const progress = length > 0 ? cur / length : 0;
  const shift = progress * layout.scrollDistance;

  return (
    <section
      id="journey"
      data-layout="horizontal"
      ref={sectionRef}
      className={styles.stageSection}
      style={{ height: layout.sectionHeight }}
    >
      <div className={styles.sticky}>
        <div
          className={`${styles.track} ${layout.compact ? styles.compact : ""}`}
          style={{ width: layout.trackWidth, transform: `translate3d(${-shift}px, 0, 0)` }}
        >
          <svg
            className={styles.svgPath}
            width={layout.trackWidth}
            height={layout.viewportHeight}
            aria-hidden="true"
          >
            <defs>
              <filter id="journey-graphite-h" x="-5%" y="-20%" width="110%" height="140%">
                <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves={2} result="n" />
                <feDisplacementMap in="SourceGraphic" in2="n" scale={2} result="d" />
                <feColorMatrix
                  in="n"
                  type="matrix"
                  values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3 0 0 0 -.75"
                  result="s"
                />
                <feComposite in="d" in2="s" operator="in" />
              </filter>
            </defs>
            <g filter="url(#journey-graphite-h)" fill="none" strokeLinecap="round">
              <path
                ref={pathRef}
                d={scribble.d}
                className={styles.pathLine}
                strokeWidth={2.4}
                opacity={0.92}
                strokeDasharray={length}
                strokeDashoffset={length - cur}
              />
              <path
                d={scribble.d}
                className={styles.pathLine}
                style={{ stroke: "var(--accent)" }}
                strokeWidth={1.1}
                opacity={0.55}
                transform="translate(2,3)"
                strokeDasharray={length}
                strokeDashoffset={length - cur}
              />
            </g>
            {journey.map((item, i) => {
              const p = layout.points[i + 1]!;
              const on = Boolean(onFlags[i]);
              const isNow = item.type === "experience" && item.now;
              return (
                <g key={item.title} className={`${styles.ringGroup} ${on ? styles.on : ""}`}>
                  <circle cx={p[0]} cy={p[1]} r={11} />
                  <circle
                    cx={p[0]}
                    cy={p[1]}
                    r={2.5}
                    fill={isNow ? "var(--acc)" : "var(--ink)"}
                    stroke="none"
                  />
                  <line x1={p[0] - 20} y1={p[1]} x2={p[0] - 7} y2={p[1]} />
                  <line x1={p[0] + 7} y1={p[1]} x2={p[0] + 20} y2={p[1]} />
                  <line x1={p[0]} y1={p[1] - 20} x2={p[0]} y2={p[1] - 7} />
                  <line x1={p[0]} y1={p[1] + 7} x2={p[0]} y2={p[1] + 20} />
                </g>
              );
            })}
          </svg>

          <div className={`${styles.pencilWrap} ${cur < 2 ? styles.idle : ""}`} ref={pencilRef}>
            <span className={styles.dust} aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
            <PencilIcon className={styles.pencilSvg} />
          </div>

          {journey.map((item, i) => {
            const p = layout.points[i + 1]!;
            const above = i % 2 === 0;
            const style: Record<string, string | number> = {
              left: p[0] - layout.cardWidth / 2,
              width: layout.cardWidth,
              "--r": `${(i % 2 ? 1 : -1) * (0.5 + (i % 3) * 0.25)}deg`,
            };
            if (above) style.bottom = layout.viewportHeight - p[1] + 40;
            else style.top = p[1] + 40;
            if (item.type === "project") style["--h"] = item.hue;
            return (
              <Card
                key={item.title}
                item={item}
                on={Boolean(onFlags[i])}
                style={style as CSSProperties}
                onOpen={() => onOpen(i)}
              />
            );
          })}
        </div>

        <div
          className={`${styles.scrollHint} ${cur > 24 ? styles.hintGone : ""}`}
          aria-hidden="true"
        >
          keep scrolling <span>→</span>
        </div>
      </div>
    </section>
  );
}
