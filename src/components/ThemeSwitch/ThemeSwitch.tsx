"use client";

import { useCallback, useRef } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { useSound } from "@/hooks/useSound";
import styles from "./ThemeSwitch.module.css";

/** Slightly uneven ray lengths so the sun looks hand drawn. */
const RAYS = [2.9, 2.2, 3.1, 2.4, 2.9, 2.1, 3.0, 2.5].map((len, i) => {
  const angle = (i * Math.PI) / 4 + 0.08 * (i % 2 ? 1 : -1);
  const inner = 8.4;
  const outer = inner + len;
  // Rounded so server and client render identical attribute strings.
  const r = (v: number) => Math.round(v * 100) / 100;
  return {
    x1: r(13 + Math.cos(angle) * inner),
    y1: r(13 + Math.sin(angle) * inner),
    x2: r(13 + Math.cos(angle) * outer),
    y2: r(13 + Math.sin(angle) * outer),
  };
});

export function ThemeSwitch() {
  const { theme, toggle } = useTheme();
  const sound = useSound();
  const ref = useRef<HTMLButtonElement>(null);

  const onClick = useCallback(() => {
    sound.ensure();
    sound.tap();
    const rect = ref.current?.getBoundingClientRect();
    toggle(rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : undefined);
  }, [sound, toggle]);

  return (
    <div className={styles.wrap}>
      <button
        ref={ref}
        type="button"
        className={styles.tsw}
        role="switch"
        aria-checked={theme === "dark"}
        aria-label="Switch between dark and light theme"
        data-theme-switch
        onClick={onClick}
      >
        <span className={styles.stars} aria-hidden="true" />
        <span className={styles.knob} aria-hidden="true">
          <i />
          <i />
          <i />
          <svg className={styles.sun} viewBox="0 0 26 26">
            {RAYS.map((r, i) => (
              <line key={i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} />
            ))}
            <circle cx="13" cy="13" r="6.2" />
          </svg>
        </span>
      </button>
      <span className={styles.tip} role="presentation" aria-hidden="true">
        {theme === "dark" ? "Dark mode" : "Light mode"}
      </span>
    </div>
  );
}
