"use client";

import { useCallback, useRef } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { useSound } from "@/hooks/useSound";
import styles from "./ThemeSwitch.module.css";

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
    <button
      ref={ref}
      type="button"
      className={styles.tsw}
      role="switch"
      aria-checked={theme === "dark"}
      aria-label="Switch between dark and light theme"
      title="Dark / light"
      data-theme-switch
      onClick={onClick}
    >
      <span className={styles.stars} aria-hidden="true" />
      <span className={styles.clouds} aria-hidden="true" />
      <span className={styles.knob} aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </button>
  );
}
