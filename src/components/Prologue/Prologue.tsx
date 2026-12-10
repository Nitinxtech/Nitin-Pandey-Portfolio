"use client";

import { useSound } from "@/hooks/useSound";
import { scrollToSection } from "@/lib/scroll";
import styles from "./Prologue.module.css";

export function Prologue() {
  const sound = useSound();

  return (
    <section id="call" className={styles.call}>
      <h2>
        Every line has
        <br /> a <i>story.</i>
      </h2>
      <div className={styles.goWrap}>
        <button
          type="button"
          className={styles.go}
          onClick={() => {
            sound.ensure();
            sound.tap();
            scrollToSection("journey", { center: true });
          }}
        >
          My Journey <span>→</span>
        </button>
      </div>
    </section>
  );
}
