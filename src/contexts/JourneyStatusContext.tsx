"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

export interface JourneyStatus {
  /** -1 before the journey has started scrolling into view. */
  index: number;
  label: string;
  percent: number;
}

interface JourneyStatusContextValue {
  status: JourneyStatus;
  setStatus: (status: JourneyStatus) => void;
}

const defaultStatus: JourneyStatus = { index: -1, label: "Open to work", percent: 0 };

const JourneyStatusContext = createContext<JourneyStatusContextValue | null>(null);

export function JourneyStatusProvider({ children }: { children: ReactNode }) {
  const [status, setStatusState] = useState<JourneyStatus>(defaultStatus);
  const last = useRef(defaultStatus);

  const setStatus = useCallback((next: JourneyStatus) => {
    const prev = last.current;
    // Percent changes every animation frame; only re-render downstream
    // consumers when something a user would notice actually changed.
    if (prev.index === next.index && Math.abs(prev.percent - next.percent) < 0.5) return;
    last.current = next;
    setStatusState(next);
  }, []);

  const value = useMemo(() => ({ status, setStatus }), [status, setStatus]);

  return <JourneyStatusContext.Provider value={value}>{children}</JourneyStatusContext.Provider>;
}

export function useJourneyStatus() {
  const ctx = useContext(JourneyStatusContext);
  if (!ctx) throw new Error("useJourneyStatus must be used within JourneyStatusProvider");
  return ctx;
}
