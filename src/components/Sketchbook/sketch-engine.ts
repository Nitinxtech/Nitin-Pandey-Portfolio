"use client";

import { boxBlur } from "@/lib/sketch";

/** Tries each URL in order and resolves with the first image that loads, or null. */
export function loadFirstAvailableImage(urls: string[]): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const queue = [...urls];
    const tryNext = () => {
      const url = queue.shift();
      if (!url) {
        resolve(null);
        return;
      }
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = tryNext;
      img.src = url;
    };
    tryNext();
  });
}

/** A simple deterministic PRNG so the generic fallback figure looks the same every time. */
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Draws a generic graphite-style portrait when no photo/sketch is available. */
export function drawFallbackFigure(ctx: CanvasRenderingContext2D): void {
  const rand = seededRandom(7);
  ctx.fillStyle = "#dcdad4";
  ctx.fillRect(0, 0, 300, 300);

  ctx.fillStyle = "#1c1c1e";
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.lineTo(6, 258);
  ctx.quadraticCurveTo(30, 218, 108, 206);
  ctx.lineTo(192, 206);
  ctx.quadraticCurveTo(270, 218, 294, 258);
  ctx.lineTo(300, 300);
  ctx.fill();

  ctx.fillStyle = "#a39e95";
  ctx.fillRect(126, 166, 48, 48);

  ctx.fillStyle = "#2e2e33";
  ctx.beginPath();
  ctx.moveTo(120, 204);
  ctx.lineTo(180, 204);
  ctx.lineTo(150, 294);
  ctx.fill();

  ctx.strokeStyle = "#6a6a72";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(120, 204);
  ctx.lineTo(94, 262);
  ctx.lineTo(130, 300);
  ctx.moveTo(180, 204);
  ctx.lineTo(206, 262);
  ctx.lineTo(170, 300);
  ctx.stroke();

  ctx.fillStyle = "#a49f95";
  ctx.beginPath();
  ctx.ellipse(105, 126, 8, 15, 0, 0, Math.PI * 2);
  ctx.ellipse(195, 126, 8, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  const gradient = ctx.createRadialGradient(150, 118, 8, 150, 126, 64);
  gradient.addColorStop(0, "#d9d4ca");
  gradient.addColorStop(1, "#8a857b");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(150, 122, 45, 58, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#111";
  ctx.beginPath();
  ctx.ellipse(150, 84, 50, 32, 0, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 80; i++) {
    const a = Math.PI * (0.92 + rand() * 1.16);
    ctx.beginPath();
    ctx.arc(
      150 + Math.cos(a) * (48 + rand() * 8),
      90 + Math.sin(a) * (44 + rand() * 6),
      9 + rand() * 9,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  for (let i = 0; i < 34; i++) {
    ctx.beginPath();
    ctx.arc(108 + rand() * 84, 64 + rand() * 30, 8 + rand() * 7, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = "#1a1a1a";
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(122, 109);
  ctx.lineTo(142, 106);
  ctx.moveTo(158, 106);
  ctx.lineTo(178, 109);
  ctx.stroke();

  ctx.fillStyle = "#222";
  ctx.beginPath();
  ctx.ellipse(132, 121, 7, 3.6, 0, 0, Math.PI * 2);
  ctx.ellipse(168, 121, 7, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#7b766c";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(149, 122);
  ctx.quadraticCurveTo(144, 142, 146, 145);
  ctx.quadraticCurveTo(150, 148, 156, 144);
  ctx.stroke();

  ctx.fillStyle = "#3b3631";
  ctx.beginPath();
  ctx.ellipse(150, 156, 16, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8a6a64";
  ctx.beginPath();
  ctx.ellipse(150, 165, 10, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
}

export interface GraphiteSource {
  canvas: HTMLCanvasElement;
  dataUrl: string;
}

function smoothstep(a: number, b: number, v: number): number {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/**
 * Turns a square source (a photo, or the generic fallback figure) into a
 * graphite-toned image using a colour-dodge-style pipeline: blur the
 * inverted luminance, dodge-blend it back over the original, then vignette
 * the edges so the portrait fades into the paper.
 */
export function buildGraphiteSource(faceImage: HTMLImageElement | null): GraphiteSource {
  const N = 400;
  const canvas = document.createElement("canvas");
  canvas.width = N;
  canvas.height = N;
  const ctx = canvas.getContext("2d")!;

  if (faceImage) {
    const size = Math.min(faceImage.width, faceImage.height);
    const sx = (faceImage.width - size) / 2;
    const sy = (faceImage.height - size) * 0.08;
    ctx.drawImage(faceImage, sx, sy, size, size, 0, 0, N, N);
  } else {
    const fallback = document.createElement("canvas");
    fallback.width = 300;
    fallback.height = 300;
    drawFallbackFigure(fallback.getContext("2d")!);
    ctx.drawImage(fallback, 0, 0, N, N);
  }

  const data = ctx.getImageData(0, 0, N, N).data;
  const n = N * N;
  const gray = new Float32Array(n);
  const inverted = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const g = 0.299 * data[i * 4]! + 0.587 * data[i * 4 + 1]! + 0.114 * data[i * 4 + 2]!;
    gray[i] = g;
    inverted[i] = 255 - g;
  }

  const blurred = boxBlur(boxBlur(inverted, N, N, 7), N, N, 7);

  const out = document.createElement("canvas");
  out.width = N;
  out.height = N;
  const outCtx = out.getContext("2d")!;
  const outImage = outCtx.createImageData(N, N);
  const outData = outImage.data;

  for (let i = 0; i < n; i++) {
    const b = blurred[i]!;
    let v = 255 - b < 1 ? 255 : Math.min(255, (gray[i]! * 255) / (255 - b));
    v = 255 * Math.pow(v / 255, 1.55);

    const px = i % N;
    const py = Math.floor(i / N);
    const dx = (px / N - 0.5) / 0.56;
    const dy = (py / N - 0.47) / 0.64;
    const vignette = 1 - smoothstep(0.6, 1, Math.sqrt(dx * dx + dy * dy));
    v = 255 - (255 - v) * vignette;

    const u = v / 255;
    outData[i * 4] = 30 + 209 * u;
    outData[i * 4 + 1] = 31 + 203 * u;
    outData[i * 4 + 2] = 34 + 185 * u;
    outData[i * 4 + 3] = 255;
  }

  outCtx.putImageData(outImage, 0, 0);
  return { canvas: out, dataUrl: out.toDataURL("image/jpeg", 0.9) };
}

/** Resizes an uploaded photo down to a sane size and returns a data URL, for localStorage + re-use. */
export function resizeImageToDataUrl(image: HTMLImageElement, maxDim = 700): string {
  const scale = Math.min(1, maxDim / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}
