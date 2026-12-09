"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import type { RefObject } from "react";

export interface JourneyProgressState {
  cur: number;
  length: number;
}

export interface UseJourneyProgressOptions {
  containerRef: RefObject<HTMLElement | null>;
  length: number;
}

/**
 * Maps page scroll position to a distance travelled along the journey's
 * SVG path, eased with a simple critically-damped follow (same feel as the
 * static prototype's scroll handler), driven by `requestAnimationFrame`.
 */
export function useJourneyProgress({
  containerRef,
  length,
}: UseJourneyProgressOptions): JourneyProgressState {
  const stateRef = useRef<JourneyProgressState>({ cur: 0, length });
  const targetRef = useRef(0);
  const listenersRef = useRef(new Set<() => void>());

  useEffect(() => {
    stateRef.current = { ...stateRef.current, length };
    targetRef.current = Math.min(targetRef.current, length);
  }, [length]);

  const subscribe = useCallback((callback: () => void) => {
    listenersRef.current.add(callback);
    return () => listenersRef.current.delete(callback);
  }, []);

  const getSnapshot = useCallback(() => stateRef.current, []);

  useEffect(() => {
    function computeTarget() {
      const el = containerRef.current;
      const len = stateRef.current.length;
      if (!el || len <= 0) return;
      const rect = el.getBoundingClientRect();
      const travel = Math.max(1, el.scrollHeight - window.innerHeight * 0.2);
      const raw = ((window.innerHeight * 0.6 - rect.top) * len) / travel;
      if (!Number.isFinite(raw)) return;
      targetRef.current = Math.max(0, Math.min(len, raw));
    }

    computeTarget();
    window.addEventListener("scroll", computeTarget, { passive: true });
    window.addEventListener("resize", computeTarget);

    let raf = 0;
    function loop() {
      const state = stateRef.current;
      const diff = targetRef.current - state.cur;
      if (Number.isFinite(diff) && Math.abs(diff) > 0.4) {
        const next = { cur: state.cur + diff * 0.14, length: state.length };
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
  }, [containerRef]);

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
