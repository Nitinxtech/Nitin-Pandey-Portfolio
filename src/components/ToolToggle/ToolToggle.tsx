"use client";

import styles from "./ToolToggle.module.css";

export type DoodleTool = "draw" | "erase";

interface ToolToggleProps {
  tool: DoodleTool;
  onToggle: () => void;
  /** Positioning only; the look comes from this component. */
  className?: string;
}

/** Switches between the pencil and the eraser. The label shows what a click switches to. */
export function ToolToggle({ tool, onToggle, className = "" }: ToolToggleProps) {
  const erasing = tool === "erase";
  return (
    <button
      type="button"
      className={`${styles.btn} ${erasing ? styles.pencilMode : ""} ${className}`}
      onClick={onToggle}
      aria-pressed={erasing}
      title={erasing ? "Back to the pencil" : "Pick up the eraser"}
    >
      <span className={styles.icon} aria-hidden="true">
        <svg
          className={styles.eraserIcon}
          viewBox="0 0 24 24"
          width="15"
          height="15"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M16.2 3.8a2 2 0 0 1 2.8 0l1.2 1.2a2 2 0 0 1 0 2.8L10.5 17.5l-5-5Z" />
          <path d="M5.5 12.5 3.8 14.2a2 2 0 0 0 0 2.8l2.7 2.7a2 2 0 0 0 1.4.6H20" />
          <path d="m8 9 7 7" />
        </svg>
        <svg
          className={styles.pencilIcon}
          viewBox="0 0 24 24"
          width="15"
          height="15"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 2.8 0l.2.2a2 2 0 0 1 0 2.8L8 19Z" />
          <path d="m14 7 3 3" />
        </svg>
      </span>
      <span>{erasing ? "Pencil" : "Erase"}</span>
    </button>
  );
}
