"use client";

import { useSyncExternalStore } from "react";
import { HORIZONTAL_QUERY } from "@/lib/journey-stage";

export type JourneyMode = "horizontal" | "vertical";

export interface ScrollSnapshot {
  scrollY: number;
  /** Document offset of the journey section before the switch. */
  top: number;
  height: number;
  viewportHeight: number;
}

let pending: ScrollSnapshot | null = null;

/** Records where the page was just before the layout flips, so it can be restored without a jump. */
function recordSnapshot() {
  const el = document.getElementById("journey");
  if (!el) {
    pending = null;
    return;
  }
  const rect = el.getBoundingClientRect();
  pending = {
    scrollY: window.scrollY,
    top: rect.top + window.scrollY,
    height: rect.height,
    viewportHeight: window.innerHeight,
  };
}

/** Returns (and clears) the snapshot taken when the mode last changed. */
export function takeScrollSnapshot(): ScrollSnapshot | null {
  const snap = pending;
  pending = null;
  return snap;
}

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(HORIZONTAL_QUERY);
  const handler = () => {
    recordSnapshot();
    onChange();
  };
  mq.addEventListener("change", handler);
  return () => mq.removeEventListener("change", handler);
}

const getSnapshot = (): JourneyMode =>
  window.matchMedia(HORIZONTAL_QUERY).matches ? "horizontal" : "vertical";

/** Server and first client render use the mobile-first vertical layout. */
const getServerSnapshot = (): JourneyMode => "vertical";

/**
 * Which journey layout to use: the pinned left-to-right stage on desktop and
 * laptop screens (>= 1024px with a fine pointer), the original vertical layout
 * otherwise. Switches live on resize, no reload needed.
 */
export function useJourneyMode(): JourneyMode {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
