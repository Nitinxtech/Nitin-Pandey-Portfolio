"use client";

import { useSound } from "@/hooks/useSound";
import { scrollToSection } from "@/lib/scroll";
import styles from "./Prologue.module.css";

export function Prologue() {
  const sound = useSound();

  return (
    <section id="call" className={styles.call}>
      <div className="mono">Chapter 00 · Prologue</div>
      <h2>
        Every line has
        <br /> a <i>story.</i>
      </h2>
      <p>
        Start with what I do today, follow the pencil back through the things I built and the tools
        I use, and end with a letter to me.
      </p>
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
    </section>
  );
}
