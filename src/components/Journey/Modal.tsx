"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { site } from "@/data/content";
import type { JourneyItem } from "@/data/types";
import styles from "./Modal.module.css";

export interface ModalProps {
  item: JourneyItem | null;
  index: number;
  onClose: () => void;
  onMinimize: () => void;
}

function Tags({ items, className }: { items: string[]; className: string }) {
  return (
    <div className={className}>
      {items.map((t, i) => (
        <i key={i}>{t}</i>
      ))}
    </div>
  );
}

function ModalBody({ item, maximized }: { item: JourneyItem; maximized: boolean }) {
  if (item.type === "experience") {
    return (
      <div className={styles.exp}>
        <i className={`${styles.hole} ${styles.h1}`} />
        <i className={`${styles.hole} ${styles.h2}`} />
        <i className={`${styles.hole} ${styles.h3}`} />
        {item.now && <div className={styles.stamp}>ACTIVE</div>}
        <h2>{item.title}</h2>
        <div className={styles.co}>{item.company}</div>
        <div className={styles.meta}>
          <span>{item.period}</span>
          <span>{item.place}</span>
        </div>
        <ul className={styles.list}>
          {item.points.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
        <Tags items={item.tech} className={styles.tags} />
      </div>
    );
  }

  if (item.type === "project") {
    return (
      <div className={styles.proj} style={{ "--h": item.hue } as React.CSSProperties}>
        <div className={styles.shot} />
        <div className={styles.projBody}>
          <h2>{item.title}</h2>
          <p>{item.long}</p>
          <div className={styles.stats}>
            {item.stats.map(([label, value], i) => (
              <div key={i}>
                <b>{value}</b>
                <span>{label}</span>
              </div>
            ))}
          </div>
          <Tags items={item.tech} className={styles.tags} />
          {item.links.map(([label, href], i) => (
            <a
              key={i}
              className={`${styles.btn} ${i ? styles.btnOutline : ""}`}
              target="_blank"
              rel="noopener noreferrer"
              href={href}
            >
              {label} ↗
            </a>
          ))}
        </div>
      </div>
    );
  }

  if (item.type === "resume") {
    return (
      <div className={styles.proj}>
        <iframe
          key={String(maximized)}
          className={styles.pdf}
          src={`${site.resumePath}#toolbar=0&navpanes=0&zoom=85`}
          title="Nitin Pandey resume"
        />
      </div>
    );
  }

  if (item.type === "skills") {
    return (
      <div className={styles.skill}>
        <h2>{item.title}</h2>
        {item.groups.map(([heading, items], i) => (
          <div key={i}>
            <h4>{heading}</h4>
            <Tags items={items} className={styles.chipList} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={styles.skill}>
      <h2>{item.title}</h2>
      {item.entries.map(([when, headline, detail], i) => (
        <div key={i} className={styles.eduEntry}>
          <small>{when.toUpperCase()}</small>
          <h4>{headline}</h4>
          <p>{detail}</p>
        </div>
      ))}
    </div>
  );
}

/** Project and resume popups are app windows with Windows XP controls. */
function windowTitle(item: JourneyItem | null): string | null {
  if (item?.type === "project") return item.url;
  if (item?.type === "resume") return "Nitin_Pandey_Resume.pdf";
  return null;
}

export function Modal({ item, index, onClose, onMinimize }: ModalProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [maxFor, setMaxFor] = useState<number | null>(null);
  const [minFor, setMinFor] = useState<number | null>(null);
  const title = windowTitle(item);
  const maximized = maxFor === index;
  const minimizing = minFor === index;

  const handleClose = useCallback(() => {
    setMaxFor(null);
    onClose();
  }, [onClose]);

  const handleMinimize = useCallback(() => {
    const sheet = sheetRef.current;
    if (!sheet || timer.current) return;
    // Fly the window toward the Island at the top centre of the screen.
    const r = sheet.getBoundingClientRect();
    sheet.style.setProperty("--mx", `${window.innerWidth / 2 - (r.left + r.width / 2)}px`);
    sheet.style.setProperty("--my", `${28 - (r.top + r.height / 2)}px`);
    setMinFor(index);
    timer.current = setTimeout(() => {
      timer.current = undefined;
      setMinFor(null);
      setMaxFor(null);
      onMinimize();
    }, 440);
  }, [index, onMinimize]);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!item) return;
    previouslyFocused.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.classList.add("lock-scroll");

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        handleClose();
        return;
      }
      if (e.key !== "Tab" || !sheetRef.current) return;
      const focusable = sheetRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("lock-scroll");
      previouslyFocused.current?.focus?.();
    };
  }, [item, handleClose]);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  if (!mounted) return null;

  return createPortal(
    <div
      className={`${styles.overlay} ${item ? styles.open : ""} ${minimizing ? styles.min : ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      role={item ? "presentation" : undefined}
    >
      <div
        className={`${styles.sheet} ${title ? styles.xp : ""} ${maximized ? styles.maxed : ""}`}
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={item?.title ?? "Details"}
      >
        {title ? (
          <div className={styles.titleBar}>
            <span className={styles.titleText}>{title}</span>
            {item?.type === "resume" && (
              <a
                className={styles.dlBtn}
                href={site.resumePath}
                download="Nitin-Pandey-Resume.pdf"
                title="Download resume"
              >
                ↓ Download
              </a>
            )}
            <button
              type="button"
              className={styles.ctl}
              aria-label="Minimize"
              title="Minimize to the Island"
              onClick={handleMinimize}
            >
              <svg viewBox="0 0 10 10" aria-hidden="true">
                <rect x="1" y="7" width="5" height="2" fill="#fff" />
              </svg>
            </button>
            <button
              type="button"
              className={styles.ctl}
              aria-label={maximized ? "Restore" : "Maximize"}
              title={maximized ? "Restore" : "Maximize"}
              onClick={() => setMaxFor(maximized ? null : index)}
            >
              <svg viewBox="0 0 10 10" aria-hidden="true" fill="none" stroke="#fff">
                {maximized ? (
                  <>
                    <path d="M3.5 3.5V1.5h5v5h-2" strokeWidth="1" />
                    <rect x="1.5" y="3.5" width="5" height="5" strokeWidth="1.6" />
                  </>
                ) : (
                  <rect x="1.5" y="1.5" width="7" height="7" strokeWidth="1.8" />
                )}
              </svg>
            </button>
            <button
              ref={closeRef}
              type="button"
              className={`${styles.ctl} ${styles.ctlClose}`}
              aria-label="Close"
              title="Close"
              onClick={handleClose}
            >
              <svg viewBox="0 0 10 10" aria-hidden="true" stroke="#fff" strokeWidth="1.8">
                <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" />
              </svg>
            </button>
          </div>
        ) : (
          <button
            ref={closeRef}
            type="button"
            className={styles.closeBtn}
            aria-label="Close"
            onClick={handleClose}
          >
            ×
          </button>
        )}
        {item && <ModalBody item={item} maximized={maximized} />}
      </div>
    </div>,
    document.body
  );
}
