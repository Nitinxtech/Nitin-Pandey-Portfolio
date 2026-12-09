"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject, PointerEvent as ReactPointerEvent } from "react";

export interface UseDoodleOptions {
  /** Returns the current stroke colour as an "r,g,b" triplet, theme-aware. */
  getStrokeColor: () => string;
  /**
   * "always" draws on any pointer immediately (good for a small canvas like
   * the footer doodle wall). "toggle" requires `drawMode` to be turned on
   * before a touch pointer draws, so a finger can still scroll the page by
   * default — used for the full-bleed desk pencil layer.
   */
  touchActivation?: "always" | "toggle";
  /** Called with a 0..1 "how fast is the pencil moving" value while drawing. */
  onStroke?: (speed: number) => void;
}

export interface UseDoodleResult {
  onPointerDown: (e: ReactPointerEvent) => void;
  onPointerMove: (e: ReactPointerEvent) => void;
  onPointerUp: (e: ReactPointerEvent) => void;
  clear: () => void;
  drawMode: boolean;
  setDrawMode: (on: boolean) => void;
  touchAction: "none" | "pan-y";
}

/** Freehand doodle drawing on a canvas, theme-aware and DPR-correct. */
export function useDoodle(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  options: UseDoodleOptions
): UseDoodleResult {
  const { getStrokeColor, touchActivation = "always", onStroke } = options;
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const drawingRef = useRef(false);
  const lastRef = useRef({ x: 0, y: 0 });
  const [drawMode, setDrawMode] = useState(false);

  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let snapshot: ImageData | null = null;
    if (canvas.width > 0 && canvas.height > 0) {
      try {
        snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
      } catch {
        snapshot = null;
      }
    }

    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
    ctxRef.current = ctx;
    if (snapshot) {
      try {
        ctx.putImageData(snapshot, 0, 0);
      } catch {
        // Size changed too much to safely restore; starting with a blank canvas is fine.
      }
    }
  }, [canvasRef]);

  useEffect(() => {
    resize();
    let timeout: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(timeout);
      timeout = setTimeout(resize, 150);
    };
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("resize", onResize);
    };
  }, [resize]);

  const localPoint = useCallback(
    (e: ReactPointerEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    },
    [canvasRef]
  );

  const onPointerDown = useCallback(
    (e: ReactPointerEvent) => {
      if (e.pointerType === "touch" && touchActivation === "toggle" && !drawMode) return;
      drawingRef.current = true;
      lastRef.current = localPoint(e);
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    },
    [drawMode, touchActivation, localPoint]
  );

  const onPointerMove = useCallback(
    (e: ReactPointerEvent) => {
      if (!drawingRef.current) return;
      const ctx = ctxRef.current;
      if (!ctx) return;
      const p = localPoint(e);
      const last = lastRef.current;
      const color = getStrokeColor();
      const speed = Math.min(1, Math.hypot(p.x - last.x, p.y - last.y) / 14);

      for (let k = 0; k < 3; k++) {
        ctx.strokeStyle = `rgba(${color},${k ? 0.22 : 0.7})`;
        ctx.lineWidth = k ? 0.8 : 1.6;
        ctx.beginPath();
        ctx.moveTo(
          last.x + (k ? Math.random() * 2 - 1 : 0),
          last.y + (k ? Math.random() * 2 - 1 : 0)
        );
        ctx.lineTo(p.x + (k ? Math.random() * 2 - 1 : 0), p.y + (k ? Math.random() * 2 - 1 : 0));
        ctx.stroke();
      }
      lastRef.current = p;
      onStroke?.(speed);
    },
    [getStrokeColor, localPoint, onStroke]
  );

  const onPointerUp = useCallback(() => {
    drawingRef.current = false;
    onStroke?.(0);
  }, [onStroke]);

  const clear = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, [canvasRef]);

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    clear,
    drawMode,
    setDrawMode,
    touchAction: touchActivation === "toggle" ? (drawMode ? "none" : "pan-y") : "pan-y",
  };
}
