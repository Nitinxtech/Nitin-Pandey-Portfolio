"use client";

import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";

interface SketchContextValue {
  /** Data URL of the current portrait source (uploaded photo, sketch.jpg, or the generated fallback figure), once ready. */
  faceUrl: string | null;
  setFaceUrl: (url: string | null) => void;
}

const SketchContext = createContext<SketchContextValue | null>(null);

export function SketchProvider({ children }: { children: ReactNode }) {
  const [faceUrl, setFaceUrl] = useState<string | null>(null);
  const value = useMemo(() => ({ faceUrl, setFaceUrl }), [faceUrl]);
  return <SketchContext.Provider value={value}>{children}</SketchContext.Provider>;
}

export function useSketchFace() {
  const ctx = useContext(SketchContext);
  if (!ctx) throw new Error("useSketchFace must be used within SketchProvider");
  return ctx;
}
