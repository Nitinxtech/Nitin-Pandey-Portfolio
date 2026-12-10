"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { site, journey } from "@/data/content";
import { useJourneyStatus } from "@/contexts/JourneyStatusContext";
import { useWindows } from "@/contexts/WindowsContext";
import { useSketchFace } from "@/contexts/SketchContext";
import { useSound } from "@/hooks/useSound";
import { scrollToSection } from "@/lib/scroll";
import styles from "./Island.module.css";

export function Island() {
  const [expanded, setExpanded] = useState(false);
  const { status } = useJourneyStatus();
  const { minimized, open, close } = useWindows();
  const [bump, setBump] = useState(false);
  const prevCount = useRef(0);
  const { faceUrl } = useSketchFace();
  const sound = useSound();
  const ref = useRef<HTMLDivElement>(null);

  const pillText =
    status.index < 0
      ? "Open to work"
      : `${String(status.index + 1).padStart(2, "0")} / ${String(journey.length).padStart(2, "0")} · ${status.label}`;

  // A window just landed in the Island: give it a little squish.
  useEffect(() => {
    const grew = minimized.length > prevCount.current;
    prevCount.current = minimized.length;
    if (!grew) return;
    const on = setTimeout(() => setBump(true), 0);
    const off = setTimeout(() => setBump(false), 650);
    return () => {
      clearTimeout(on);
      clearTimeout(off);
    };
  }, [minimized.length]);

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
      className={`${styles.isl} ${expanded ? styles.expanded : ""} ${bump ? styles.bump : ""}`}
      style={
        {
          "--extra": minimized.length ? `${minimized.length * 40 + 34}px` : "0px",
        } as React.CSSProperties
      }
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
        {minimized.length > 0 && (
          <span className={styles.badge} aria-label={`${minimized.length} minimized`}>
            {minimized.length}
          </span>
        )}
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
        {minimized.length > 0 && (
          <div className={styles.tasks}>
            <div className={styles.tasksHead}>Minimized</div>
            {minimized.map((i) => (
              <div key={i} className={styles.task}>
                <button
                  type="button"
                  className={styles.taskOpen}
                  onClick={(e) => {
                    e.stopPropagation();
                    setExpanded(false);
                    open(i);
                  }}
                >
                  <i className={styles.taskIcon} aria-hidden="true" />
                  <span>{journey[i]?.title}</span>
                </button>
                <button
                  type="button"
                  className={styles.taskClose}
                  aria-label={`Close ${journey[i]?.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    close(i);
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className={styles.bar} style={{ width: `${status.percent}%` }} />
    </div>
  );
}
