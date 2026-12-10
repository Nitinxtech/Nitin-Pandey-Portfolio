"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { journey } from "@/data/content";
import { useWindows } from "@/contexts/WindowsContext";
import { useJourneyMode, takeScrollSnapshot } from "@/hooks/useJourneyMode";
import { useScrollScratch } from "@/hooks/useScrollScratch";
import { useSound } from "@/hooks/useSound";
import { JourneyVertical } from "./JourneyVertical";
import { JourneyHorizontal } from "./JourneyHorizontal";
import { Modal } from "./Modal";
import styles from "./Journey.module.css";

/**
 * Journey section. Picks the pinned left-to-right stage on desktop/laptop
 * screens and the original vertical layout elsewhere, and owns what both
 * share: the detail modal, the scroll-driven pencil sound and the
 * "tap to enable sound" hint.
 */
export function Journey() {
  const mode = useJourneyMode();
  const sound = useSound();
  const { openIndex, open, minimize, close: closeWindow } = useWindows();
  const [inView, setInView] = useState(false);

  // Keep the reader in the same place when the layout flips on resize.
  useLayoutEffect(() => {
    const snap = takeScrollSnapshot();
    if (!snap) return;
    const el = document.getElementById("journey");
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const newTop = rect.top + window.scrollY;
    const vh = window.innerHeight;
    let y = snap.scrollY;
    const endOld = snap.top + Math.max(0, snap.height - snap.viewportHeight);
    if (snap.scrollY >= endOld) {
      // Below the journey: shift by however much the section grew or shrank.
      y = snap.scrollY + (rect.height - snap.height);
    } else if (snap.scrollY > snap.top) {
      // Inside the journey: keep the same fraction of progress.
      const f = (snap.scrollY - snap.top) / Math.max(1, snap.height - snap.viewportHeight);
      y = newTop + f * Math.max(0, rect.height - vh);
    }
    window.scrollTo({ top: Math.max(0, y), behavior: "instant" });
  }, [mode]);

  // Is the journey on screen? Only then does scrolling scratch.
  useEffect(() => {
    const el = document.getElementById("journey");
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => setInView(entry.isIntersecting)),
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [mode]);

  useScrollScratch(inView);

  const close = useCallback(() => {
    if (openIndex !== null) closeWindow(openIndex);
  }, [openIndex, closeWindow]);
  const minimizeOpen = useCallback(() => {
    if (openIndex !== null) minimize(openIndex);
  }, [openIndex, minimize]);
  const openItem = openIndex !== null ? (journey[openIndex] ?? null) : null;
  const showSoundHint = inView && !sound.muted && sound.audioState !== "running";

  return (
    <>
      {mode === "horizontal" ? (
        <JourneyHorizontal onOpen={open} />
      ) : (
        <JourneyVertical onOpen={open} />
      )}
      {showSoundHint && (
        <button type="button" className={styles.soundHint} onClick={() => sound.ensure()}>
          tap to enable sound
        </button>
      )}
      <Modal item={openItem} index={openIndex ?? 0} onClose={close} onMinimize={minimizeOpen} />
    </>
  );
}
