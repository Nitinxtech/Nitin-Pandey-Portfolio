"use client";

import { useEffect, useRef, useState } from "react";
import { Terminal } from "@/components/Terminal/Terminal";
import { Sketchbook } from "@/components/Sketchbook/Sketchbook";
import type { SketchbookHandle } from "@/components/Sketchbook/Sketchbook";
import styles from "./InsideComputer.module.css";

export interface InsideComputerProps {
  open: boolean;
  onClose: () => void;
}

function useClock() {
  const [clock, setClock] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString("en-GB", { hour12: false }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return clock;
}

export function InsideComputer({ open, onClose }: InsideComputerProps) {
  const sketchbookRef = useRef<SketchbookHandle>(null);
  const clock = useClock();

  useEffect(() => {
    if (open) {
      document.body.classList.add("lock-scroll", "ins");
      return () => document.body.classList.remove("lock-scroll", "ins");
    }
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <div className={`${styles.inside} ${open ? styles.on : ""}`} aria-hidden={!open}>
      <div className={styles.bar}>
        <button type="button" onClick={onClose}>
          ← Back to desk
        </button>
        <span className={styles.title}>Graphite OS 1.0 · terminal · type help</span>
        <span>{clock}</span>
      </div>
      <div className={styles.body}>
        <Terminal
          active={open}
          onExit={onClose}
          playSketch={() => sketchbookRef.current?.play()}
          openPhotoPicker={() => sketchbookRef.current?.openPicker()}
        />
        <div className={styles.pageSlot}>
          <Sketchbook ref={sketchbookRef} />
        </div>
      </div>
    </div>
  );
}
