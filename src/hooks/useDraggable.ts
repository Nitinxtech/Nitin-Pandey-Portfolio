"use client";

import { useCallback, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, KeyboardEvent as ReactKeyboardEvent } from "react";

export interface DragOffset {
  x: number;
  y: number;
}

export interface UseDraggableOptions {
  /** Called the first time a pointer move crosses the drag threshold. */
  onDragStart?: () => void;
  /** Called when a drag ends (pointer released after having moved). */
  onDragEnd?: () => void;
  /** Called on a plain click/tap that was never a drag. */
  onActivate?: () => void;
  /** Arrow-key nudge distance in pixels. */
  step?: number;
  /** Ignore touch pointers for dragging (e.g. so the item doesn't fight page scroll). */
  ignoreTouch?: boolean;
  /** Minimum pointer travel, in pixels, before a press counts as a drag. */
  threshold?: number;
}

export interface UseDraggableResult {
  offset: DragOffset;
  dragging: boolean;
  /** First-time hover/focus affordance flag, cleared after the caller shows its hint once. */
  reset: () => void;
  onPointerDown: (e: ReactPointerEvent) => void;
  onPointerMove: (e: ReactPointerEvent) => void;
  onPointerUp: (e: ReactPointerEvent) => void;
  onPointerCancel: (e: ReactPointerEvent) => void;
  onKeyDown: (e: ReactKeyboardEvent) => void;
}

/**
 * Pointer-based drag for a desk item that must also support a plain click
 * (distinct from a drag), and arrow-key nudging when focused.
 */
export function useDraggable({
  onDragStart,
  onDragEnd,
  onActivate,
  step = 8,
  ignoreTouch = false,
  threshold = 5,
}: UseDraggableOptions = {}): UseDraggableResult {
  const [offset, setOffset] = useState<DragOffset>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const base = useRef<DragOffset>({ x: 0, y: 0 });
  const current = useRef<DragOffset>({ x: 0, y: 0 });
  const start = useRef<DragOffset>({ x: 0, y: 0 });
  const moved = useRef(false);
  const activePointerId = useRef<number | null>(null);
  const touchTap = useRef<{ id: number; x: number; y: number } | null>(null);

  const onPointerDown = useCallback(
    (e: ReactPointerEvent) => {
      if (e.button > 0) return;
      if (ignoreTouch && e.pointerType === "touch") {
        // Not draggable, but a plain tap still activates.
        touchTap.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
        return;
      }
      moved.current = false;
      start.current = { x: e.clientX, y: e.clientY };
      activePointerId.current = e.pointerId;
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        // Pointer capture can fail harmlessly (e.g. already released).
      }
    },
    [ignoreTouch]
  );

  const onPointerMove = useCallback(
    (e: ReactPointerEvent) => {
      if (activePointerId.current !== e.pointerId) return;
      const dx = e.clientX - start.current.x;
      const dy = e.clientY - start.current.y;
      if (!moved.current && Math.abs(dx) + Math.abs(dy) > threshold) {
        moved.current = true;
        setDragging(true);
        onDragStart?.();
      }
      if (moved.current) {
        const next = { x: base.current.x + dx, y: base.current.y + dy };
        current.current = next;
        setOffset(next);
      }
    },
    [onDragStart, threshold]
  );

  const endDrag = useCallback(
    (e: ReactPointerEvent) => {
      const tap = touchTap.current;
      if (tap && tap.id === e.pointerId) {
        touchTap.current = null;
        const travel = Math.abs(e.clientX - tap.x) + Math.abs(e.clientY - tap.y);
        if (e.type === "pointerup" && travel <= threshold * 2) onActivate?.();
        return;
      }
      if (activePointerId.current !== e.pointerId) return;
      activePointerId.current = null;
      if (moved.current) {
        base.current = current.current;
        setDragging(false);
        onDragEnd?.();
      } else {
        onActivate?.();
      }
      moved.current = false;
    },
    [onDragEnd, onActivate, threshold]
  );

  const onKeyDown = useCallback(
    (e: ReactKeyboardEvent) => {
      const deltas: Record<string, DragOffset> = {
        ArrowUp: { x: 0, y: -step },
        ArrowDown: { x: 0, y: step },
        ArrowLeft: { x: -step, y: 0 },
        ArrowRight: { x: step, y: 0 },
      };
      const delta = deltas[e.key];
      if (!delta) return;
      e.preventDefault();
      const next = { x: base.current.x + delta.x, y: base.current.y + delta.y };
      base.current = next;
      current.current = next;
      setOffset(next);
    },
    [step]
  );

  const reset = useCallback(() => {
    base.current = { x: 0, y: 0 };
    current.current = { x: 0, y: 0 };
    setOffset({ x: 0, y: 0 });
    setDragging(false);
  }, []);

  return {
    offset,
    dragging,
    reset,
    onPointerDown,
    onPointerMove,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onKeyDown,
  };
}
