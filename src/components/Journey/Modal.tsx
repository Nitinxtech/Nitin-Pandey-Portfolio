"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { JourneyItem } from "@/data/types";
import styles from "./Modal.module.css";

export interface ModalProps {
  item: JourneyItem | null;
  index: number;
  onClose: () => void;
}

function pad2(n: number) {
  return n < 10 ? `0${n}` : String(n);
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

function ModalBody({ item, index }: { item: JourneyItem; index: number }) {
  if (item.type === "experience") {
    return (
      <div className={styles.exp}>
        <i className={`${styles.hole} ${styles.h1}`} />
        <i className={`${styles.hole} ${styles.h2}`} />
        <i className={`${styles.hole} ${styles.h3}`} />
        {item.now && <div className={styles.stamp}>ACTIVE</div>}
        <small>WORK ORDER № {pad2(index + 1)}</small>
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
        <div className={styles.wbar}>
          <i />
          <i />
          <i />
          <span>{item.url}</span>
        </div>
        <div className={styles.shot} />
        <div className={styles.projBody}>
          <small>{item.tag.toUpperCase()}</small>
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

  if (item.type === "skills") {
    return (
      <div className={styles.skill}>
        <small>SKETCHBOOK · THE TOOLKIT</small>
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
      <small>SKETCHBOOK · FOUNDATION</small>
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

export function Modal({ item, index, onClose }: ModalProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!item) return;
    previouslyFocused.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.classList.add("lock-scroll");

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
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
  }, [item, onClose]);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  if (!mounted) return null;

  return createPortal(
    <div
      className={`${styles.overlay} ${item ? styles.open : ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role={item ? "presentation" : undefined}
    >
      <div
        className={styles.sheet}
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={item?.title ?? "Details"}
      >
        <button
          ref={closeRef}
          type="button"
          className={styles.closeBtn}
          aria-label="Close"
          onClick={onClose}
        >
          ×
        </button>
        {item && <ModalBody item={item} index={index} />}
      </div>
    </div>,
    document.body
  );
}
