"use client";

import type { CSSProperties } from "react";
import { site } from "@/data/content";
import type { JourneyItem, ResumeItem } from "@/data/types";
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

function ResumeCard({ item, on, style, onOpen }: CardProps & { item: ResumeItem }) {
  return (
    <button
      type="button"
      className={`${styles.card} ${styles.resume} ${on ? styles.on : ""}`}
      style={style}
      onClick={onOpen}
    >
      <div className={styles.sheet}>
        <b className={styles.sheetName}>Nitin Pandey</b>
        <span className={styles.sheetRole}>{site.role}</span>
        {[78, 92, 64, 86, 58, 80].map((w, i) => (
          <i
            key={i}
            className={i % 3 === 0 ? styles.sheetHead : styles.sheetLine}
            style={{ width: `${w}%` }}
          />
        ))}
        <span className={styles.sheen} />
      </div>
      <div className={styles.resumeBody}>
        <h3>{item.title}</h3>
        <span className={styles.more}>Open resume →</span>
      </div>
    </button>
  );
}

export function Card({ item, on, style, onOpen }: CardProps) {
  if (item.type === "resume")
    return <ResumeCard item={item} on={on} style={style} onOpen={onOpen} />;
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
