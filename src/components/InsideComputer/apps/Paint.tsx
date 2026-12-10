"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { formatPath } from "@/lib/terminal/vfs";
import type { FsPath, Vfs } from "@/lib/terminal/vfs";
import styles from "./apps.module.css";

type Tool = "pencil" | "brush" | "eraser" | "fill" | "line" | "rect" | "ellipse";

const TOOLS: { id: Tool; label: string; glyph: string }[] = [
  { id: "pencil", label: "Pencil", glyph: "✎" },
  { id: "brush", label: "Brush", glyph: "🖌" },
  { id: "eraser", label: "Eraser", glyph: "⌫" },
  { id: "fill", label: "Fill with color", glyph: "◪" },
  { id: "line", label: "Line", glyph: "╱" },
  { id: "rect", label: "Rectangle", glyph: "▭" },
  { id: "ellipse", label: "Ellipse", glyph: "◯" },
];

const PALETTE = [
  "#000000",
  "#808080",
  "#800000",
  "#808000",
  "#008000",
  "#008080",
  "#000080",
  "#800080",
  "#808040",
  "#004040",
  "#0080ff",
  "#004080",
  "#4000ff",
  "#804000",
  "#ffffff",
  "#c0c0c0",
  "#ff0000",
  "#ffff00",
  "#00ff00",
  "#00ffff",
  "#0000ff",
  "#ff00ff",
  "#ffff80",
  "#00ff80",
  "#80ffff",
  "#8080ff",
  "#ff0080",
  "#ff8040",
];

const W = 800;
const H = 520;

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function floodFill(ctx: CanvasRenderingContext2D, startX: number, startY: number, hex: string) {
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  const at = (x: number, y: number) => (y * W + x) * 4;
  const x0 = Math.floor(startX);
  const y0 = Math.floor(startY);
  if (x0 < 0 || y0 < 0 || x0 >= W || y0 >= H) return;
  const i0 = at(x0, y0);
  const base = [d[i0]!, d[i0 + 1]!, d[i0 + 2]!];
  const [r, g, b] = hexToRgb(hex);
  const near = (i: number) =>
    Math.abs(d[i]! - base[0]!) + Math.abs(d[i + 1]! - base[1]!) + Math.abs(d[i + 2]! - base[2]!) <
    48;
  const seen = new Uint8Array(W * H);
  const stack = [x0, y0];
  while (stack.length) {
    const y = stack.pop()!;
    const x = stack.pop()!;
    if (x < 0 || y < 0 || x >= W || y >= H || seen[y * W + x]) continue;
    seen[y * W + x] = 1;
    const i = at(x, y);
    if (!near(i)) continue;
    d[i] = r;
    d[i + 1] = g;
    d[i + 2] = b;
    d[i + 3] = 255;
    stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
  }
  ctx.putImageData(img, 0, 0);
}

interface PaintProps {
  fs: Vfs;
  /** An image file to open, or null for a blank canvas. */
  path: FsPath | null;
  /** Folder new drawings are saved into. */
  saveDir: FsPath;
}

export function Paint({ fs, path, saveDir }: PaintProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number; snap: ImageData | null } | null>(null);
  const savedAt = useRef<FsPath | null>(path);
  const [tool, setTool] = useState<Tool>("pencil");
  const [color, setColor] = useState("#000000");
  const [size, setSize] = useState(3);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, W, H);
    const content = path ? fs.get(path) : null;
    if (
      content?.type === "file" &&
      (content.content.startsWith("data:image") || content.content.startsWith("/"))
    ) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0);
      img.src = content.content;
    }
  }, [fs, path]);

  const point = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  };

  const stroke = (ctx: CanvasRenderingContext2D) => {
    const erasing = tool === "eraser";
    ctx.strokeStyle = erasing ? "#fff" : color;
    ctx.fillStyle = color;
    ctx.lineWidth = erasing ? size * 3 + 4 : tool === "brush" ? size * 2 + 2 : size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  };

  const onDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const ctx = e.currentTarget.getContext("2d");
    if (!ctx || e.button === 2) return;
    const p = point(e);
    if (tool === "fill") {
      floodFill(ctx, p.x, p.y, color);
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    const shape = tool === "line" || tool === "rect" || tool === "ellipse";
    drag.current = { ...p, snap: shape ? ctx.getImageData(0, 0, W, H) : null };
    if (!shape) {
      stroke(ctx);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + 0.01, p.y);
      ctx.stroke();
    }
  };

  const onMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const start = drag.current;
    const ctx = e.currentTarget.getContext("2d");
    if (!start || !ctx) return;
    const p = point(e);
    stroke(ctx);
    if (!start.snap) {
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      return;
    }
    ctx.putImageData(start.snap, 0, 0);
    ctx.beginPath();
    if (tool === "line") {
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(p.x, p.y);
    } else if (tool === "rect") {
      ctx.rect(start.x, start.y, p.x - start.x, p.y - start.y);
    } else {
      ctx.ellipse(
        (start.x + p.x) / 2,
        (start.y + p.y) / 2,
        Math.abs(p.x - start.x) / 2,
        Math.abs(p.y - start.y) / 2,
        0,
        0,
        Math.PI * 2
      );
    }
    ctx.stroke();
  };

  const onUp = () => {
    drag.current = null;
  };

  const clear = useCallback(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, W, H);
    setStatus("");
  }, []);

  const save = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const target = savedAt.current ?? [...saveDir, fs.uniqueName(saveDir, "Untitled", ".png")];
    const res = fs.write(target, canvas.toDataURL("image/png"));
    if (res.ok) savedAt.current = target;
    setStatus(res.ok ? `Saved to ${formatPath(target)}` : res.error);
  };

  return (
    <div className={styles.paint}>
      <div className={styles.paintBar}>
        {TOOLS.map((t) => (
          <button
            key={t.id}
            type="button"
            title={t.label}
            aria-label={t.label}
            aria-pressed={tool === t.id}
            className={`${styles.tool} ${tool === t.id ? styles.toolOn : ""}`}
            onClick={() => setTool(t.id)}
          >
            {t.glyph}
          </button>
        ))}
        <label className={styles.sizePick}>
          Size
          <select value={size} onChange={(e) => setSize(Number(e.target.value))}>
            {[1, 3, 6, 10, 16].map((s) => (
              <option key={s} value={s}>
                {s}px
              </option>
            ))}
          </select>
        </label>
        <button type="button" className={styles.barBtn} onClick={clear}>
          Clear
        </button>
        <button type="button" className={`${styles.barBtn} ${styles.barPrimary}`} onClick={save}>
          Save
        </button>
      </div>
      <div className={styles.paintStage}>
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className={styles.canvas}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          aria-label="Drawing canvas"
        />
      </div>
      <div className={styles.paintFoot}>
        <div className={styles.palette}>
          <span className={styles.current} style={{ background: color }} />
          {PALETTE.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Color ${c}`}
              className={styles.swatch}
              style={{ background: c }}
              onClick={() => setColor(c)}
            />
          ))}
        </div>
        <span className={styles.status}>{status}</span>
      </div>
    </div>
  );
}
