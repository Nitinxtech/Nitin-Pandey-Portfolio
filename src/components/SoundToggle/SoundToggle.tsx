"use client";

import { useSound } from "@/hooks/useSound";
import styles from "./SoundToggle.module.css";

export function SoundToggle() {
  const sound = useSound();
  return (
    <button
      type="button"
      className={styles.snd}
      onClick={() => {
        sound.ensure();
        sound.toggleMuted();
      }}
    >
      {sound.muted ? "♪ sound off" : "♪ sound on"}
    </button>
  );
}
