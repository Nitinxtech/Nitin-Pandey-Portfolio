"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { site, journey } from "@/data/content";
import { useJourneyStatus } from "@/contexts/JourneyStatusContext";
import { useSketchFace } from "@/contexts/SketchContext";
import { useSound } from "@/hooks/useSound";
import { scrollToSection } from "@/lib/scroll";
import styles from "./Island.module.css";

export function Island() {
  const [expanded, setExpanded] = useState(false);
  const { status } = useJourneyStatus();
  const { faceUrl } = useSketchFace();
  const sound = useSound();
  const ref = useRef<HTMLDivElement>(null);

  const chapterText =
    status.index < 0
      ? "Scroll to begin"
      : `Chapter ${String(status.index + 1).padStart(2, "0")} — ${status.label}`;
  const pillText =
    status.index < 0
      ? "Open to work"
      : `${String(status.index + 1).padStart(2, "0")} / ${String(journey.length).padStart(2, "0")} · ${status.label}`;

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setExpanded(false);
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  const toggle = useCallback(
    (e: React.MouseEvent) => {
      if ((e.target as HTMLElement).closest("a,button")) return;
      sound.ensure();
      sound.tap();
      setExpanded((v) => !v);
    },
    [sound]
  );

  return (
    <div
      ref={ref}
      className={`${styles.isl} ${expanded ? styles.expanded : ""}`}
      role="button"
      tabIndex={0}
      aria-label="Status"
      onClick={toggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setExpanded((v) => !v);
        }
      }}
    >
      <div className={styles.pill}>
        <i className={styles.dot} />
        <span className={styles.pillText}>{pillText}</span>
        <i className={styles.lens} />
      </div>
      <div className={styles.expand}>
        <div className={styles.top}>
          <div className={styles.avatarFrame}>
            <div className={styles.avatarPhoto}>
              {faceUrl && <Image src={faceUrl} alt="" width={84} height={84} unoptimized />}
            </div>
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className={styles.info}>
            <b>{site.name}</b>
            <span>{site.role}</span>
            <em>
              <i className={styles.dot} />
              Open to new work
            </em>
          </div>
        </div>
        <div className={styles.actions}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Desk
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(false);
              scrollToSection("journey", { center: true });
            }}
          >
            Journey
          </button>
          <a className={styles.primary} href={`mailto:${site.email}`}>
            Email
          </a>
        </div>
        <div className={styles.chapter}>{chapterText}</div>
      </div>
      <div className={styles.bar} style={{ width: `${status.percent}%` }} />
    </div>
  );
}
