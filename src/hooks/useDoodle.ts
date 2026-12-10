"use client";

import { useCallback, useEffect, useRef } from "react";
import type { RefObject, PointerEvent as ReactPointerEvent } from "react";

/** How long a finger must rest before a touch starts drawing instead of scrolling. */
const LONG_PRESS_MS = 280;
/** Finger travel (px) before the long-press is abandoned and the page scrolls. */
const SCROLL_SLOP = 8;
/** Eraser brush diameter in CSS px. */
const ERASER_SIZE = 30;

export interface UseDoodleOptions {
  /** Returns the current stroke colour as an "r,g,b" triplet, theme-aware. */
  getStrokeColor: () => string;
  /**
   * "always": any pointer draws immediately (small canvas such as the footer).
   * "longpress": mouse and pen draw immediately, but a finger must rest for a
   * moment first, so a normal swipe still scrolls the page (full-bleed desk).
   */
  touchActivation?: "always" | "longpress";
  /** Called with a 0..1 "how fast is the pencil moving" value while drawing. */
  onStroke?: (speed: number) => void;
  /** "erase" rubs out existing strokes instead of drawing. Defaults to "draw". */
  tool?: "draw" | "erase";
}

export interface UseDoodleResult {
  onPointerDown: (e: ReactPointerEvent) => void;
  onPointerMove: (e: ReactPointerEvent) => void;
  onPointerUp: (e: ReactPointerEvent) => void;
  onPointerCancel: (e: ReactPointerEvent) => void;
  clear: () => void;
}

/** Freehand doodle drawing on a canvas, theme-aware and DPR-correct. */
export function useDoodle(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  options: UseDoodleOptions
): UseDoodleResult {
  const { getStrokeColor, touchActivation = "always", onStroke, tool = "draw" } = options;
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const drawingRef = useRef(false);
  const lastRef = useRef({ x: 0, y: 0 });
  const pendingRef = useRef<{ x: number; y: number; point: { x: number; y: number } } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
        // Size changed too much to safely restore; a blank canvas is fine.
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

  // Once a touch has become a stroke, stop the browser from scrolling under it.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const block = (ev: TouchEvent) => {
      if (drawingRef.current && ev.cancelable) ev.preventDefault();
    };
    canvas.addEventListener("touchmove", block, { passive: false });
    return () => canvas.removeEventListener("touchmove", block);
  }, [canvasRef]);

  const localPoint = useCallback(
    (e: ReactPointerEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    },
    [canvasRef]
  );

  const cancelPending = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    pendingRef.current = null;
  }, []);

  const onPointerDown = useCallback(
    (e: ReactPointerEvent) => {
      const point = localPoint(e);
      if (e.pointerType === "touch" && touchActivation === "longpress") {
        pendingRef.current = { x: e.clientX, y: e.clientY, point };
        timerRef.current = setTimeout(() => {
          const pending = pendingRef.current;
          if (!pending) return;
          drawingRef.current = true;
          lastRef.current = pending.point;
          pendingRef.current = null;
          timerRef.current = null;
        }, LONG_PRESS_MS);
        return;
      }
      drawingRef.current = true;
      lastRef.current = point;
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    },
    [touchActivation, localPoint]
  );

  const onPointerMove = useCallback(
    (e: ReactPointerEvent) => {
      const pending = pendingRef.current;
      if (pending) {
        // Finger moved before the long-press fired: the user is scrolling.
        if (Math.hypot(e.clientX - pending.x, e.clientY - pending.y) > SCROLL_SLOP) cancelPending();
        return;
      }
      if (!drawingRef.current) return;
      const ctx = ctxRef.current;
      if (!ctx) return;
      const p = localPoint(e);
      const last = lastRef.current;
      if (tool === "erase") {
        ctx.save();
        ctx.globalCompositeOperation = "destination-out";
        ctx.strokeStyle = "#000";
        ctx.lineWidth = ERASER_SIZE;
        ctx.beginPath();
        ctx.moveTo(last.x, last.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.restore();
        lastRef.current = p;
        return;
      }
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
    [getStrokeColor, localPoint, onStroke, cancelPending, tool]
  );

  const stop = useCallback(() => {
    cancelPending();
    if (drawingRef.current) onStroke?.(0);
    drawingRef.current = false;
  }, [cancelPending, onStroke]);

  const clear = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (canvas && ctx) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
  }, [canvasRef]);

  return { onPointerDown, onPointerMove, onPointerUp: stop, onPointerCancel: stop, clear };
}
