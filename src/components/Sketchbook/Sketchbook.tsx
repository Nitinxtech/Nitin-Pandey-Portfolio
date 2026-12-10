"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { site } from "@/data/content";
import { useSketchFace } from "@/contexts/SketchContext";
import { PencilIcon } from "@/components/icons/PencilIcon";
import type { Vfs } from "@/lib/terminal/vfs";
import { PhotoDialog } from "./PhotoDialog";
import { generateScribblePath } from "@/lib/sketch";
import {
  buildGraphiteSource,
  loadFirstAvailableImage,
  resizeImageToDataUrl,
} from "./sketch-engine";
import styles from "./Sketchbook.module.css";

export interface SketchbookHandle {
  play: () => void;
  openPicker: () => void;
}

const PAPER_COLOR = "#efeadb";

interface SketchbookProps {
  fs: Vfs;
}

export const Sketchbook = forwardRef<SketchbookHandle, SketchbookProps>(function Sketchbook(
  { fs },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const penRef = useRef<HTMLDivElement>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const sourceRef = useRef<HTMLCanvasElement | null>(null);
  const runningRef = useRef(false);
  const doneRef = useRef(false);
  const { setFaceUrl } = useSketchFace();
  const [caption, setCaption] = useState("self-portrait · graphite 2B");

  const rebuildSource = useCallback(
    (faceImage: HTMLImageElement | null) => {
      const { canvas, dataUrl } = buildGraphiteSource(faceImage);
      sourceRef.current = canvas;
      setFaceUrl(dataUrl);

      const target = canvasRef.current;
      if (target) {
        target.width = 600;
        target.height = 600;
        const ctx = target.getContext("2d")!;
        ctx.fillStyle = PAPER_COLOR;
        ctx.fillRect(0, 0, target.width, target.height);
      }
      doneRef.current = false;
      setCaption("self-portrait · graphite 2B");
    },
    [setFaceUrl]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const sketchImage = await loadFirstAvailableImage([
        "/sketch.jpg",
        "/sketch.jpeg",
        "/sketch.png",
      ]);
      if (cancelled) return;
      if (sketchImage) {
        rebuildSource(sketchImage);
        return;
      }
      // An older build saved uploads here; drop it so the default is always my photo.
      try {
        localStorage.removeItem("face");
      } catch {
        // ignore
      }
      const photo = await loadFirstAvailableImage(["/me.png", "/me.jpg", "/me.jpeg"]);
      if (cancelled) return;
      rebuildSource(photo);
    })();
    return () => {
      cancelled = true;
    };
    // rebuildSource is stable (useCallback with a stable dep); only run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const play = useCallback(() => {
    const canvas = canvasRef.current;
    const source = sourceRef.current;
    const pen = penRef.current;
    if (!canvas || !source || !pen || runningRef.current) return;
    runningRef.current = true;
    doneRef.current = false;
    setCaption("sketching…");

    const width = canvas.width;
    const height = canvas.height;
    const ctx = canvas.getContext("2d")!;

    const mask = document.createElement("canvas");
    mask.width = width;
    mask.height = height;
    const maskCtx = mask.getContext("2d")!;
    maskCtx.lineCap = "butt";
    maskCtx.lineJoin = "round";

    const texture = document.createElement("canvas");
    texture.width = width;
    texture.height = height;
    const textureCtx = texture.getContext("2d")!;

    const points = generateScribblePath(width, height);
    let cursor = 0;
    const perFrame = Math.max(2, Math.ceil(points.length / 230));
    let fade = 0;
    let prev: (typeof points)[number] | null = null;

    pen.classList.add(styles.active);

    function paint() {
      ctx.fillStyle = PAPER_COLOR;
      ctx.fillRect(0, 0, width, height);
      textureCtx.globalCompositeOperation = "source-over";
      textureCtx.clearRect(0, 0, width, height);
      textureCtx.drawImage(source!, 0, 0, width, height);
      textureCtx.globalCompositeOperation = "destination-in";
      textureCtx.drawImage(mask, 0, 0);
      textureCtx.globalCompositeOperation = "source-over";
      ctx.drawImage(texture, 0, 0);
    }

    function placePen(point: (typeof points)[number], wobble: number) {
      const scale = canvas!.clientWidth / width;
      pen!.style.transform = `translate(${point[0] * scale}px, ${point[1] * scale}px)`;
      const svg = pen!.firstElementChild as HTMLElement | null;
      if (svg) svg.style.transform = `rotate(${32 + wobble}deg)`;
    }

    function frame() {
      if (cursor < points.length) {
        const end = Math.min(points.length, cursor + perFrame);
        for (; cursor < end; cursor++) {
          const p = points[cursor]!;
          if (p[4] && prev) {
            maskCtx.strokeStyle = `rgba(255,255,255,${p[2]})`;
            maskCtx.lineWidth = p[3];
            maskCtx.beginPath();
            maskCtx.moveTo(prev[0], prev[1]);
            maskCtx.lineTo(p[0], p[1]);
            maskCtx.stroke();
          }
          prev = p;
        }
        paint();

        ctx.strokeStyle = "rgba(24,24,28,.38)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        const start = Math.max(0, cursor - 26);
        for (let j = start; j < cursor; j++) {
          const pt = points[j]!;
          if (!pt[4] || j === start) ctx.moveTo(pt[0], pt[1]);
          else ctx.lineTo(pt[0], pt[1]);
        }
        ctx.stroke();

        placePen(points[cursor - 1]!, Math.sin(cursor * 0.9) * 5);
        requestAnimationFrame(frame);
      } else if (fade < 14) {
        fade++;
        maskCtx.fillStyle = "rgba(255,255,255,.2)";
        maskCtx.fillRect(0, 0, width, height);
        paint();
        requestAnimationFrame(frame);
      } else {
        maskCtx.fillStyle = "#fff";
        maskCtx.fillRect(0, 0, width, height);
        paint();
        pen!.classList.remove(styles.active);
        runningRef.current = false;
        doneRef.current = true;
        setCaption("self-portrait · graphite 2B");
      }
    }

    requestAnimationFrame(frame);
  }, []);

  const openPicker = useCallback(() => setPickerOpen(true), []);

  useImperativeHandle(ref, () => ({ play, openPicker }), [play, openPicker]);

  const loadSrc = useCallback(
    (src: string) => {
      const img = new Image();
      img.onload = () => {
        const resized = new Image();
        resized.onload = () => {
          rebuildSource(resized);
          play();
        };
        resized.src = resizeImageToDataUrl(img);
      };
      img.src = src;
    },
    [rebuildSource, play]
  );

  const loadFile = useCallback(
    (file: File | undefined) => {
      if (!file || !file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = () => loadSrc(String(reader.result));
      reader.readAsDataURL(file);
    },
    [loadSrc]
  );

  return (
    <aside
      className={styles.page}
      id="sketchbook-page"
      aria-label="Sketchbook"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        loadFile(e.dataTransfer.files[0]);
      }}
    >
      <div className={styles.tape} aria-hidden="true" />
      <div className={styles.pageHead}>
        <span>Sketchbook</span>
        <span>page 01</span>
      </div>
      <div className={styles.canvasWrap}>
        <canvas ref={canvasRef} width={600} height={600} />
        <div className={styles.pen} ref={penRef}>
          <PencilIcon className={styles.penSvg} />
        </div>
      </div>
      <div className={styles.caption}>{caption}</div>
      <dl className={styles.info}>
        <div>
          <dt>Name</dt>
          <dd>{site.name}</dd>
        </div>
        <div>
          <dt>Role</dt>
          <dd>{site.role}</dd>
        </div>
        <div>
          <dt>Now at</dt>
          <dd>CG Infinity</dd>
        </div>
        <div>
          <dt>Based in</dt>
          <dd>{site.city}</dd>
        </div>
      </dl>
      <button type="button" className={styles.uploadBtn} onClick={openPicker}>
        sketch a different photo
      </button>
      {pickerOpen && (
        <PhotoDialog
          fs={fs}
          onClose={() => setPickerOpen(false)}
          onPick={(src) => {
            setPickerOpen(false);
            loadSrc(src);
          }}
        />
      )}
    </aside>
  );
});
