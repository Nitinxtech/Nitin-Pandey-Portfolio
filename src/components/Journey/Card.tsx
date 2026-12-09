"use client";

import type { CSSProperties } from "react";
import type { JourneyItem } from "@/data/types";
import styles from "./Journey.module.css";

export interface CardProps {
  item: JourneyItem;
  on: boolean;
  style: CSSProperties;
  onOpen: () => void;
}

function Tags({ items }: { items: string[] }) {
  return (
    <div className={styles.chips2}>
      {items.map((t, i) => (
        <i key={i}>{t}</i>
      ))}
    </div>
  );
}

export function Card({ item, on, style, onOpen }: CardProps) {
  const typeClass =
    item.type === "experience" ? styles.exp : item.type === "project" ? styles.proj : styles.skill;

  return (
    <button
      type="button"
      className={`${styles.card} ${typeClass} ${on ? styles.on : ""}`}
      style={style}
      onClick={onOpen}
    >
      {item.type === "experience" && (
        <>
          {item.now && <span className={styles.live}>NOW</span>}
          <small>{item.tag}</small>
          <h3>{item.title}</h3>
          <p>
            <b>{item.company}</b> · {item.period}
          </p>
          <p style={{ marginTop: 6 }}>{item.summary}</p>
          <span className={styles.more}>Open work order →</span>
        </>
      )}
      {item.type === "project" && (
        <>
          <div className={styles.thumb} style={{ "--h": item.hue } as CSSProperties} />
          <div className={styles.projBody}>
            <small>{item.tag}</small>
            <h3>{item.title}</h3>
            <p>{item.summary}</p>
            <span className={styles.more}>Open project →</span>
          </div>
        </>
      )}
      {item.type === "skills" && (
        <>
          <small>{item.tag}</small>
          <h3>{item.title}</h3>
          <p>{item.summary}</p>
          <Tags items={item.groups.map(([heading]) => heading)} />
          <span className={styles.more}>Open file →</span>
        </>
      )}
      {item.type === "education" && (
        <>
          <small>{item.tag}</small>
          <h3>{item.title}</h3>
          <p>{item.summary}</p>
          <Tags items={item.chips} />
          <span className={styles.more}>Open file →</span>
        </>
      )}
    </button>
  );
}
