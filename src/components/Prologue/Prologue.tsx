"use client";

import { useEffect, useState } from "react";
import { useJourneyMode } from "@/hooks/useJourneyMode";
import { useSound } from "@/hooks/useSound";
import { scrollToSection } from "@/lib/scroll";
import { PencilIcon } from "@/components/icons/PencilIcon";
import styles from "./Prologue.module.css";

export function Prologue() {
  const sound = useSound();
  const mode = useJourneyMode();
  const [reached, setReached] = useState(false);

  // On desktop a pencil rests beside the button; it goes away once the stage is reached.
  useEffect(() => {
    const el = document.getElementById("journey");
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => setReached(entry.isIntersecting)),
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [mode]);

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
        {mode === "horizontal" && (
          <span
            className={`${styles.rest} ${reached ? styles.restGone : ""}`}
            data-testid="rest-pencil"
            aria-hidden="true"
          >
            <PencilIcon />
          </span>
        )}
      </div>
    </section>
  );
}
