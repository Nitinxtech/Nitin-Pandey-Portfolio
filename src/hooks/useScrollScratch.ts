"use client";

import { useEffect } from "react";
import { audioEngine } from "@/lib/audio-engine";

/**
 * Drives the pencil scratch sound from the real page scroll velocity (px/ms),
 * not from the eased progress value, which is tiny. While `active` is false
 * (journey off screen) the sound is silenced.
 */
export function useScrollScratch(active: boolean) {
  useEffect(() => {
    if (!active) {
      audioEngine.scratch(0);
      return;
    }
    let lastY = window.scrollY;
    let lastT = performance.now();
    let level = 0;
    let raf = 0;

    const onScroll = () => {
      const now = performance.now();
      const y = window.scrollY;
      const velocity = Math.abs(y - lastY) / Math.max(1, now - lastT);
      lastY = y;
      lastT = now;
      // Slow scrolling is still audible; fast scrolling saturates at 1.
      const target = velocity < 0.03 ? 0 : Math.min(1, 0.3 + velocity / 2.5);
      level = Math.max(level * 0.8, target);
    };

    const loop = () => {
      level *= 0.9;
      audioEngine.scratch(level < 0.03 ? 0 : level);
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      audioEngine.scratch(0);
    };
  }, [active]);
}
