"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import type { RefObject } from "react";
import { stageProgress } from "@/lib/journey-stage";

export interface JourneyProgressState {
  cur: number;
  length: number;
}

export interface UseJourneyProgressOptions {
  containerRef: RefObject<HTMLElement | null>;
  /** Length of the SVG path being drawn. */
  length: number;
  /**
   * "vertical": the pencil follows the page scroll down a tall section.
   * "stage": the section is a pinned stage; progress is how far through its
   * scroll distance the page is (0..1 mapped onto the path length).
   */
  mode?: "vertical" | "stage";
}

/**
 * Maps page scroll position to a distance travelled along the journey's
 * SVG path, eased with a simple critically-damped follow (same feel as the
 * static prototype's scroll handler), driven by `requestAnimationFrame`.
 */
export function useJourneyProgress({
  containerRef,
  length,
  mode = "vertical",
}: UseJourneyProgressOptions): JourneyProgressState {
  const stateRef = useRef<JourneyProgressState>({ cur: 0, length });
  const targetRef = useRef(0);
  const listenersRef = useRef(new Set<() => void>());

  const subscribe = useCallback((callback: () => void) => {
    listenersRef.current.add(callback);
    return () => listenersRef.current.delete(callback);
  }, []);

  const getSnapshot = useCallback(() => stateRef.current, []);

  useEffect(() => {
    stateRef.current = { ...stateRef.current, length };
    targetRef.current = Math.min(targetRef.current, length);

    function computeTarget() {
      const el = containerRef.current;
      const len = stateRef.current.length;
      if (!el || len <= 0) return;
      const rect = el.getBoundingClientRect();
      let raw: number;
      if (mode === "stage") {
        raw = stageProgress(rect.top, rect.height, window.innerHeight) * len;
      } else {
        const travel = Math.max(1, el.scrollHeight - window.innerHeight * 0.2);
        raw = ((window.innerHeight * 0.6 - rect.top) * len) / travel;
      }
      if (!Number.isFinite(raw)) return;
      targetRef.current = Math.max(0, Math.min(len, raw));
    }

    computeTarget();
    window.addEventListener("scroll", computeTarget, { passive: true });
    window.addEventListener("resize", computeTarget);

    let raf = 0;
    let last = performance.now();
    function loop(now: number) {
      // Frame-rate independent easing so the pencil glides the same on any display.
      const dt = Math.min(64, now - last);
      last = now;
      const state = stateRef.current;
      const diff = targetRef.current - state.cur;
      if (Number.isFinite(diff) && Math.abs(diff) > 0.05) {
        const k = 1 - Math.exp(-dt / 140);
        const next = { cur: state.cur + diff * k, length: state.length };
        stateRef.current = next;
        listenersRef.current.forEach((l) => l());
      }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("scroll", computeTarget);
      window.removeEventListener("resize", computeTarget);
      cancelAnimationFrame(raf);
    };
  }, [containerRef, length, mode]);

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
