"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";

interface WindowsContextValue {
  /** Journey item shown in the popup, if any. */
  openIndex: number | null;
  /** Journey items parked in the Island, oldest first. */
  minimized: number[];
  open: (index: number) => void;
  minimize: (index: number) => void;
  /** Ends the task: closes the popup and drops it from the Island. */
  close: (index: number) => void;
}

const WindowsContext = createContext<WindowsContextValue | null>(null);

export function WindowsProvider({ children }: { children: ReactNode }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [minimized, setMinimized] = useState<number[]>([]);

  const open = useCallback((index: number) => {
    setMinimized((list) => list.filter((i) => i !== index));
    setOpenIndex(index);
  }, []);

  const minimize = useCallback((index: number) => {
    setMinimized((list) => (list.includes(index) ? list : [...list, index]));
    setOpenIndex((cur) => (cur === index ? null : cur));
  }, []);

  const close = useCallback((index: number) => {
    setMinimized((list) => list.filter((i) => i !== index));
    setOpenIndex((cur) => (cur === index ? null : cur));
  }, []);

  const value = useMemo(
    () => ({ openIndex, minimized, open, minimize, close }),
    [openIndex, minimized, open, minimize, close]
  );

  return <WindowsContext.Provider value={value}>{children}</WindowsContext.Provider>;
}

export function useWindows() {
  const ctx = useContext(WindowsContext);
  if (!ctx) throw new Error("useWindows must be used within WindowsProvider");
  return ctx;
}
