"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import styles from "./apps.module.css";

export interface MenuItem {
  label?: string;
  onClick?: () => void;
  disabled?: boolean;
  bold?: boolean;
  sep?: boolean;
  sub?: MenuItem[];
}

interface ContextMenuProps {
  x: number;
  y: number;
  items: MenuItem[];
  onClose: () => void;
}

const WIDTH = 190;

function Items({ items, onClose }: { items: MenuItem[]; onClose: () => void }): ReactNode {
  return items.map((item, i) =>
    item.sep ? (
      <hr key={i} className={styles.cmSep} />
    ) : (
      <div key={i} className={styles.cmRow}>
        <button
          type="button"
          role="menuitem"
          disabled={item.disabled}
          className={`${styles.cmItem} ${item.bold ? styles.cmBold : ""}`}
          onClick={() => {
            if (item.sub) return;
            item.onClick?.();
            onClose();
          }}
        >
          {item.label}
          {item.sub && <span aria-hidden="true">▸</span>}
        </button>
        {item.sub && (
          <div className={`${styles.cm} ${styles.cmSub}`} role="menu">
            <Items items={item.sub} onClose={onClose} />
          </div>
        )}
      </div>
    )
  );
}

export function ContextMenu({ x, y, items, onClose }: ContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    window.addEventListener("pointerdown", onDown, true);
    return () => window.removeEventListener("pointerdown", onDown, true);
  }, [onClose]);

  const height = items.length * 24;
  const left = Math.max(0, Math.min(x, window.innerWidth - WIDTH - 4));
  const top = Math.max(0, Math.min(y, window.innerHeight - height - 48));

  return (
    <div
      ref={ref}
      className={styles.cm}
      style={{ left, top, width: WIDTH }}
      role="menu"
      onContextMenu={(e) => e.preventDefault()}
    >
      <Items items={items} onClose={onClose} />
    </div>
  );
}
