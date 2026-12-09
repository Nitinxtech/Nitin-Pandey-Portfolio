"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { journey } from "@/data/content";
import { useJourneyStatus } from "@/contexts/JourneyStatusContext";
import { useJourneyProgress } from "@/hooks/useJourneyProgress";
import { buildJourneyPath } from "@/lib/journey-path";
import { PencilIcon } from "@/components/icons/PencilIcon";
import { Card } from "./Card";
import { Modal } from "./Modal";
import styles from "./Journey.module.css";

export function Journey() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const pencilRef = useRef<HTMLDivElement>(null);
  const { setStatus } = useJourneyStatus();
  const [layout, setLayout] = useState(() => buildJourneyPath(1100, journey.length));
  const [length, setLength] = useState(0);
  const [thresholds, setThresholds] = useState<number[]>([]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const rebuild = () => {
      if (el.clientWidth > 0) setLayout(buildJourneyPath(el.clientWidth, journey.length));
    };
    rebuild();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", rebuild);
      return () => window.removeEventListener("resize", rebuild);
    }
    let timeout: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver(() => {
      clearTimeout(timeout);
      timeout = setTimeout(rebuild, 120);
    });
    observer.observe(el);
    return () => {
      clearTimeout(timeout);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const total = path.getTotalLength();
    setLength(total);
    const itemPoints = layout.points.slice(1, -1);
    const next = itemPoints.map(([, targetY]) => {
      let lo = 0;
      let hi = total;
      for (let k = 0; k < 26; k++) {
        const mid = (lo + hi) / 2;
        if (path.getPointAtLength(mid).y < targetY) lo = mid;
        else hi = mid;
      }
      return lo;
    });
    setThresholds(next);
  }, [layout]);

  const { cur } = useJourneyProgress({ containerRef, length });

  const onFlags = useMemo(() => thresholds.map((t) => cur >= t - 6), [thresholds, cur]);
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

  // Moves the pencil by writing its transform directly (an SVG path's
  // geometry only exists on the live DOM node, so this reads `pathRef`
  // inside an effect rather than during render).
  useLayoutEffect(() => {
    const path = pathRef.current;
    const pencil = pencilRef.current;
    if (!path || !pencil || length <= 0) return;
    const p = path.getPointAtLength(Math.min(cur, length));
    pencil.style.transform = `translate(${p.x}px, ${p.y}px)`;
  }, [cur, length]);

  const openItem = openIndex !== null ? (journey[openIndex] ?? null) : null;

  const close = useCallback(() => setOpenIndex(null), []);

  return (
    <section
      id="journey"
      className={styles.story}
      ref={containerRef}
      style={{ height: layout.height }}
    >
      <svg className={styles.svgPath} width={layout.width} height={layout.height}>
        <defs>
          <filter id="journey-graphite" x="-5%" y="-5%" width="110%" height="110%">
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
        <g filter="url(#journey-graphite)" fill="none" strokeLinecap="round">
          <path
            ref={pathRef}
            d={layout.d}
            className={styles.pathLine}
            strokeWidth={2.4}
            opacity={0.92}
            strokeDasharray={length}
            strokeDashoffset={length - cur}
          />
          <path
            d={layout.d}
            className={styles.pathLine}
            strokeWidth={0.7}
            opacity={0.4}
            transform="translate(2,-1.5)"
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
        <PencilIcon className={styles.pencilSvg} />
      </div>

      {journey.map((item, i) => {
        const p = layout.points[i + 1]!;
        const on = Boolean(onFlags[i]);
        const style: Record<string, string | number> = {
          top: p[1] - (item.type === "project" ? 60 : 44),
          "--r": `${(i % 2 ? 1 : -1) * (0.6 + (i % 3) * 0.3)}deg`,
        };
        if (layout.mobile) {
          style.left = 56;
          style.right = 12;
          style.width = "auto";
        } else {
          style[i % 2 ? "left" : "right"] = "3%";
        }
        if (item.type === "project") style["--h"] = item.hue;

        return (
          <Card
            key={item.title}
            item={item}
            on={on}
            style={style as CSSProperties}
            onOpen={() => setOpenIndex(i)}
          />
        );
      })}

      <Modal item={openItem} index={openIndex ?? 0} onClose={close} />
    </section>
  );
}
