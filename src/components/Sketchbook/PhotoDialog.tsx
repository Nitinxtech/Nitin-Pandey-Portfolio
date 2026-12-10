"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { isImageFile } from "@/lib/terminal/vfs";
import type { FsPath, Vfs } from "@/lib/terminal/vfs";
import styles from "./PhotoDialog.module.css";

interface PhotoDialogProps {
  fs: Vfs;
  onPick: (src: string) => void;
  onClose: () => void;
}

type Mode = "choose" | "camera" | "browse";

const PICTURES: FsPath = ["Users", "visitor", "Pictures"];
const DOCUMENTS: FsPath = ["Users", "visitor", "Documents"];

interface FolderItem {
  name: string;
  isDir: boolean;
  src: string;
}

function folderItems(fs: Vfs, at: FsPath): FolderItem[] {
  return (fs.list(at) ?? []).flatMap<FolderItem>(({ name, node }) => {
    if (node.type === "dir") return [{ name, isDir: true, src: "" }];
    if (isImageFile(name) && /^(data:image|\/)/.test(node.content)) {
      return [{ name, isDir: false, src: node.content }];
    }
    return [];
  });
}

export function PhotoDialog({ fs, onPick, onClose }: PhotoDialogProps) {
  const [mode, setMode] = useState<Mode>("choose");
  const [error, setError] = useState("");
  const [folder, setFolder] = useState<FsPath>(DOCUMENTS);
  const [selected, setSelected] = useState<FolderItem | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const items = useMemo(
    () => (mode === "browse" ? folderItems(fs, folder) : []),
    [fs, mode, folder]
  );

  const go = (path: FsPath) => {
    setFolder(path);
    setSelected(null);
  };

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  const startCamera = async () => {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("No camera is available in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 960 } },
      });
      streamRef.current = stream;
      setMode("camera");
    } catch {
      setError("Windows could not access a camera. Allow camera permission and try again.");
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (mode === "camera" && video && streamRef.current) {
      video.srcObject = streamRef.current;
      void video.play().catch(() => undefined);
    }
  }, [mode]);

  const capture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const side = Math.min(video.videoWidth, video.videoHeight);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 600;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(
      video,
      (video.videoWidth - side) / 2,
      (video.videoHeight - side) / 2,
      side,
      side,
      0,
      0,
      600,
      600
    );
    const dataUrl = canvas.toDataURL("image/png");
    const name = fs.uniqueName(PICTURES, "Webcam", ".png");
    fs.write([...PICTURES, name], dataUrl);
    stopCamera();
    onPick(dataUrl);
  };

  const open = () => {
    if (selected && !selected.isDir) onPick(selected.src);
  };

  const activate = (item: FolderItem) => {
    if (item.isDir) go([...folder, item.name]);
    else onPick(item.src);
  };

  const title = mode === "camera" ? "Camera" : mode === "browse" ? "Open" : "Sketch a photo";

  return createPortal(
    <div className={styles.scrim} role="presentation" onPointerDown={(e) => e.stopPropagation()}>
      <div className={styles.dialog} role="dialog" aria-label={title}>
        <div className={styles.bar}>
          <span>{title}</span>
          <button type="button" className={styles.x} aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className={styles.body}>
          {mode === "choose" && (
            <>
              <p className={styles.msg}>How would you like to add a photo to sketch?</p>
              <div className={styles.choices}>
                <button type="button" className={styles.choice} onClick={startCamera}>
                  <span aria-hidden="true">📷</span>
                  Take a picture
                </button>
                <button type="button" className={styles.choice} onClick={() => setMode("browse")}>
                  <span aria-hidden="true">📁</span>
                  Upload from My Computer
                </button>
              </div>
              {error && <p className={styles.err}>{error}</p>}
            </>
          )}

          {mode === "camera" && (
            <div className={styles.cam}>
              <video ref={videoRef} className={styles.video} muted playsInline />
              <div className={styles.row}>
                <button type="button" className={styles.btn} onClick={capture}>
                  Take picture
                </button>
                <button
                  type="button"
                  className={styles.btn}
                  onClick={() => {
                    stopCamera();
                    setMode("choose");
                  }}
                >
                  Back
                </button>
              </div>
            </div>
          )}

          {mode === "browse" && (
            <>
              <div className={styles.lookin}>
                <span>Look in:</span>
                <div className={styles.path}>C:\{folder.join("\\")}</div>
                <button
                  type="button"
                  className={styles.btn}
                  disabled={folder.length === 0}
                  onClick={() => go(folder.slice(0, -1))}
                >
                  Up
                </button>
              </div>
              <div className={styles.list} role="listbox" aria-label="Files">
                {items.length === 0 && <p className={styles.empty}>This folder has no pictures.</p>}
                {items.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    role="option"
                    aria-selected={selected === item}
                    className={`${styles.item} ${selected === item ? styles.sel : ""}`}
                    onClick={() => setSelected(item)}
                    onDoubleClick={() => activate(item)}
                  >
                    {item.isDir ? (
                      <span className={styles.folder} aria-hidden="true">
                        📁
                      </span>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.src} alt="" />
                    )}
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>
              <div className={styles.row}>
                <button
                  type="button"
                  className={styles.btn}
                  disabled={!selected}
                  onClick={() => (selected?.isDir ? activate(selected) : open())}
                >
                  Open
                </button>
                <button type="button" className={styles.btn} onClick={() => setMode("choose")}>
                  Back
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.fullscreenElement ?? document.body
  );
}
