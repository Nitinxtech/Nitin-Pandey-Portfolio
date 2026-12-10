"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type {
  CSSProperties,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";
import { Terminal } from "@/components/Terminal/Terminal";
import { Sketchbook } from "@/components/Sketchbook/Sketchbook";
import type { SketchbookHandle } from "@/components/Sketchbook/Sketchbook";
import { useResume } from "@/hooks/useResume";
import { audioEngine } from "@/lib/audio-engine";
import { scrollToSection } from "@/lib/scroll";
import { createVfs, formatPath, isImageFile } from "@/lib/terminal/vfs";
import type { FsPath } from "@/lib/terminal/vfs";
import type { AppId } from "@/lib/terminal/types";
import { site } from "@/data/content";
import { ContextMenu } from "./apps/ContextMenu";
import type { MenuItem } from "./apps/ContextMenu";
import { Explorer } from "./apps/Explorer";
import { FsItem } from "./apps/FsItem";
import { Notepad } from "./apps/Notepad";
import { Paint } from "./apps/Paint";
import { FolderIcon, NotepadIcon, PaintIcon, iconFor } from "./apps/icons";
import styles from "./InsideComputer.module.css";

export interface InsideComputerProps {
  open: boolean;
  onClose: () => void;
}

type WinId = "terminal" | "sketch" | AppId;

const WIN_IDS: WinId[] = ["terminal", "sketch", "paint", "notepad", "explorer"];

interface WinState {
  open: boolean;
  min: boolean;
  max: boolean;
  dx: number;
  dy: number;
}

const closedWin: WinState = { open: false, min: false, max: false, dx: 0, dy: 0 };

const INITIAL: Record<WinId, WinState> = {
  terminal: { ...closedWin, open: true },
  sketch: { ...closedWin, open: true },
  paint: closedWin,
  notepad: closedWin,
  explorer: closedWin,
};

const HOME: FsPath = ["Users", "visitor"];
const DESKTOP: FsPath = [...HOME, "Desktop"];
const DOCUMENTS: FsPath = [...HOME, "Documents"];

const WIN_CLASS: Record<WinId, string> = {
  terminal: styles.winTerm!,
  sketch: styles.winSketch!,
  paint: styles.winPaint!,
  notepad: styles.winNotepad!,
  explorer: styles.winExplorer!,
};

const iconClasses = {
  root: styles.icon!,
  sel: styles.sel!,
  art: styles.art!,
  lbl: styles.lbl!,
  edit: styles.iconEdit!,
};

const pathKey = (path: FsPath) => formatPath(path);

function blankImage(): string {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 520;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 800, 520);
  }
  return canvas.toDataURL("image/png");
}

function useClock() {
  const [clock, setClock] = useState<string | null>(null);
  useEffect(() => {
    const tick = () =>
      setClock(new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);
  return clock;
}

const isCoarse = () => window.matchMedia("(pointer: coarse)").matches;

function TerminalIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect
        x="3"
        y="7"
        width="42"
        height="34"
        rx="3"
        fill="#0c0c0c"
        stroke="#c9c9c9"
        strokeWidth="2"
      />
      <rect x="3" y="7" width="42" height="7" rx="3" fill="#2a5bd7" />
      <path d="M10 22l7 5-7 5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M21 33h12" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

function SketchIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect
        x="6"
        y="6"
        width="32"
        height="38"
        rx="2"
        fill="#fbfaf4"
        stroke="#8b887c"
        strokeWidth="2"
      />
      <path
        d="M12 16h20M12 22h20M12 28h12"
        stroke="#b9b6aa"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M44 10 30 36l-3 7 1-8L40 8Z"
        fill="#8b5cf6"
        stroke="#fff"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ResumeIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M10 4h20l10 10v30H10Z"
        fill="#fff"
        stroke="#6b7280"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M30 4v10h10"
        fill="#dbe4f5"
        stroke="#6b7280"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M16 24h18M16 30h18M16 36h11"
        stroke="#2a5bd7"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function JourneyIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="19" fill="#3a9e3a" stroke="#fff" strokeWidth="2" />
      <path d="M17 14v20l17-10Z" fill="#fff" />
    </svg>
  );
}

function StartFlag() {
  return (
    <span className={styles.flag} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

interface XPWindowProps {
  id: WinId;
  title: string;
  state: WinState;
  zIndex: number;
  front: boolean;
  onFocus: (id: WinId) => void;
  onChange: (id: WinId, patch: Partial<WinState>) => void;
  icon: ReactNode;
  children: ReactNode;
}

function XPWindow({
  id,
  title: titleText,
  state,
  zIndex,
  front,
  onFocus,
  onChange,
  icon,
  children,
}: XPWindowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const hidden = !state.open || state.min;

  const onTitleDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button") || state.max) return;
    drag.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onTitleMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const last = drag.current;
    const el = ref.current;
    if (!last || !el) return;
    const rect = el.getBoundingClientRect();
    let dx = e.clientX - last.x;
    let dy = e.clientY - last.y;
    // Keep the title bar reachable.
    if (rect.top + dy < 0) dy = -rect.top;
    if (rect.top + dy > window.innerHeight - 80) dy = window.innerHeight - 80 - rect.top;
    if (rect.right + dx < 90) dx = 90 - rect.right;
    if (rect.left + dx > window.innerWidth - 90) dx = window.innerWidth - 90 - rect.left;
    drag.current = { x: last.x + dx, y: last.y + dy };
    onChange(id, { dx: state.dx + dx, dy: state.dy + dy });
  };

  const stopDrag = () => {
    drag.current = null;
  };

  const classes = [
    styles.win,
    WIN_CLASS[id],
    state.max ? styles.maxed : "",
    hidden ? styles.winHidden : "",
    front ? "" : styles.back,
  ].join(" ");

  const style = {
    zIndex,
    "--dx": `${state.dx}px`,
    "--dy": `${state.dy}px`,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      className={classes}
      style={style}
      onPointerDownCapture={() => onFocus(id)}
      aria-hidden={hidden}
    >
      <div
        className={styles.title}
        onPointerDown={onTitleDown}
        onPointerMove={onTitleMove}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        onDoubleClick={() => onChange(id, { max: !state.max })}
      >
        <span className={styles.tIcon}>{icon}</span>
        <span className={styles.tText}>{titleText}</span>
        <button
          type="button"
          className={styles.wBtn}
          onClick={() => onChange(id, { min: true })}
          aria-label={`Minimize ${titleText}`}
          tabIndex={hidden ? -1 : 0}
        >
          <svg viewBox="0 0 10 10" aria-hidden="true">
            <path d="M1 8h5" stroke="#fff" strokeWidth="2" />
          </svg>
        </button>
        <button
          type="button"
          className={styles.wBtn}
          onClick={() => onChange(id, { max: !state.max })}
          aria-label={`Maximize ${titleText}`}
          tabIndex={hidden ? -1 : 0}
        >
          <svg viewBox="0 0 10 10" aria-hidden="true">
            <rect
              x="1.2"
              y="1.2"
              width="7.6"
              height="7.6"
              fill="none"
              stroke="#fff"
              strokeWidth="1.6"
            />
            <path d="M1 2h8" stroke="#fff" strokeWidth="2.4" />
          </svg>
        </button>
        <button
          type="button"
          className={`${styles.wBtn} ${styles.wClose}`}
          onClick={() => onChange(id, { open: false })}
          aria-label={`Close ${titleText}`}
          tabIndex={hidden ? -1 : 0}
        >
          <svg viewBox="0 0 10 10" aria-hidden="true">
            <path d="M2 2l6 6M8 2 2 8" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className={styles.winBody}>{children}</div>
    </div>
  );
}

export function InsideComputer({ open, onClose }: InsideComputerProps) {
  const sketchbookRef = useRef<SketchbookHandle>(null);
  const termWinRef = useRef<HTMLDivElement>(null);
  const clock = useClock();
  const resume = useResume();
  const [wins, setWins] = useState(INITIAL);
  const [order, setOrder] = useState<WinId[]>([
    "explorer",
    "notepad",
    "paint",
    "sketch",
    "terminal",
  ]);
  const [startOpen, setStartOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [fs] = useState(createVfs);
  useSyncExternalStore(fs.subscribe, fs.getVersion, fs.getVersion);
  const [explorerPath, setExplorerPath] = useState<FsPath>(HOME);
  const [notepadPath, setNotepadPath] = useState<FsPath | null>(null);
  const [paintDoc, setPaintDoc] = useState<{ path: FsPath | null; n: number }>({
    path: null,
    n: 0,
  });
  const [menu, setMenu] = useState<{ x: number; y: number; items: MenuItem[] } | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [phase, setPhase] = useState<"boot" | "desktop">("boot");

  const front = order[order.length - 1]!;

  const focusTerminalInput = useCallback(() => {
    if (isCoarse()) return;
    requestAnimationFrame(() => {
      termWinRef.current?.querySelector("input")?.focus({ preventScroll: true });
    });
  }, []);

  const bringToFront = useCallback((id: WinId) => {
    setOrder((prev) =>
      prev[prev.length - 1] === id ? prev : [...prev.filter((w) => w !== id), id]
    );
    setStartOpen(false);
  }, []);

  const patchWin = useCallback((id: WinId, patch: Partial<WinState>) => {
    setWins((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));
  }, []);

  const launch = useCallback(
    (id: WinId) => {
      patchWin(id, { open: true, min: false });
      bringToFront(id);
      if (id === "terminal") focusTerminalInput();
    },
    [patchWin, bringToFront, focusTerminalInput]
  );

  const toggleTask = useCallback(
    (id: WinId) => {
      if (!wins[id].min && front === id) patchWin(id, { min: true });
      else launch(id);
    },
    [wins, front, patchWin, launch]
  );

  const onWinFocus = useCallback(
    (id: WinId) => {
      bringToFront(id);
      if (id === "terminal") focusTerminalInput();
    },
    [bringToFront, focusTerminalInput]
  );

  const openJourney = useCallback(() => {
    onClose();
    setTimeout(() => scrollToSection("journey", { center: true }), 1300);
  }, [onClose]);

  const downloadResume = useCallback(() => {
    if (resume.available) resume.download();
  }, [resume]);

  useEffect(() => {
    if (open) {
      document.body.classList.add("lock-scroll", "ins");
      return () => document.body.classList.remove("lock-scroll", "ins");
    }
  }, [open]);

  // Power-on sequence: boot splash, then the desktop.
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!open) {
      const id = setTimeout(() => setPhase(reduced ? "desktop" : "boot"), 700);
      return () => clearTimeout(id);
    }
    if (reduced) {
      const id = setTimeout(() => setPhase("desktop"), 0);
      return () => clearTimeout(id);
    }
    audioEngine.startup();
    const toDesktop = setTimeout(() => setPhase("desktop"), 2800);
    return () => clearTimeout(toDesktop);
  }, [open]);

  // Full screen while inside the computer; leaving full screen leaves the computer.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });
  useEffect(() => {
    if (!open) return;
    let entered = false;
    let cancelled = false;
    const root = document.documentElement;
    // The browser drops full screen while a native file dialog is open; that
    // must not be mistaken for the user leaving the computer.
    let picking = false;
    let restore = false;
    let pickTimer: ReturnType<typeof setTimeout> | undefined;
    const onPickerClick = (e: Event) => {
      const t = e.target;
      if (t instanceof HTMLInputElement && t.type === "file") picking = true;
    };
    const onFocus = () => {
      if (!picking) return;
      clearTimeout(pickTimer);
      pickTimer = setTimeout(() => {
        picking = false;
      }, 1500);
    };
    const onChange = () => {
      if (entered && !document.fullscreenElement) {
        if (picking) {
          restore = true;
          return;
        }
        entered = false;
        onCloseRef.current();
      }
    };
    // Full screen needs a user gesture to come back: do it on the next click or key.
    const onGesture = () => {
      if (!restore || document.fullscreenElement) return;
      restore = false;
      void root.requestFullscreen().catch(() => {});
    };
    document.addEventListener("pointerdown", onGesture, true);
    // Some browsers still count the file chooser as a gesture; try straight away.
    document.addEventListener("change", onGesture, true);
    document.addEventListener("keydown", onGesture, true);
    document.addEventListener("click", onPickerClick, true);
    window.addEventListener("focus", onFocus);
    document.addEventListener("fullscreenchange", onChange);
    if (root.requestFullscreen && !document.fullscreenElement) {
      root
        .requestFullscreen()
        .then(() => {
          if (cancelled) void document.exitFullscreen().catch(() => {});
          else entered = true;
        })
        .catch(() => {});
    }
    return () => {
      cancelled = true;
      clearTimeout(pickTimer);
      document.removeEventListener("pointerdown", onGesture, true);
      document.removeEventListener("change", onGesture, true);
      document.removeEventListener("keydown", onGesture, true);
      document.removeEventListener("click", onPickerClick, true);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("fullscreenchange", onChange);
      const wasEntered = entered;
      entered = false;
      if (wasEntered && document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    };
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !open) return;
      if (menu) setMenu(null);
      else if (startOpen) setStartOpen(false);
      else onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, startOpen, menu]);

  const refresh = useCallback(() => {
    setRefreshing(true);
    fs.touch();
    setTimeout(() => setRefreshing(false), 350);
  }, [fs]);

  const launchApp = useCallback(
    (app: AppId, path?: FsPath) => {
      if (app === "notepad") {
        let target = path;
        if (!target) {
          target = [...DESKTOP, fs.uniqueName(DESKTOP, "New Text Document", ".txt")];
          fs.write(target, "");
        }
        setNotepadPath(target);
      } else if (app === "paint") {
        setPaintDoc((d) => ({ path: path ?? null, n: d.n + 1 }));
      } else {
        setExplorerPath(path ?? HOME);
      }
      launch(app);
    },
    [fs, launch]
  );

  const openPath = useCallback(
    (path: FsPath) => {
      const node = fs.get(path);
      if (!node) return;
      if (node.type === "dir") launchApp("explorer", path);
      else launchApp(isImageFile(path[path.length - 1]!) ? "paint" : "notepad", path);
    },
    [fs, launchApp]
  );

  const deleteEntry = useCallback(
    (path: FsPath) => {
      fs.remove(path, true);
      setSelected(null);
    },
    [fs]
  );

  const commitRename = useCallback(
    (path: FsPath, next: string | null) => {
      setRenaming(null);
      if (next !== null) fs.rename(path, next);
    },
    [fs]
  );

  const startRename = useCallback((path: FsPath) => {
    setSelected(pathKey(path));
    setRenaming(pathKey(path));
  }, []);

  const createEntry = useCallback(
    (dir: FsPath, kind: "folder" | "text" | "image") => {
      const name =
        kind === "folder"
          ? fs.uniqueName(dir, "New Folder")
          : kind === "text"
            ? fs.uniqueName(dir, "New Text Document", ".txt")
            : fs.uniqueName(dir, "New Image", ".png");
      const path = [...dir, name];
      if (kind === "folder") fs.mkdir(path);
      else fs.write(path, kind === "text" ? "" : blankImage());
      startRename(path);
    },
    [fs, startRename]
  );

  const newMenu = useCallback(
    (dir: FsPath): MenuItem[] => [
      { label: "Folder", onClick: () => createEntry(dir, "folder") },
      { label: "Text Document", onClick: () => createEntry(dir, "text") },
      { label: "Image (Paint)", onClick: () => createEntry(dir, "image") },
    ],
    [createEntry]
  );

  const showMenu = useCallback((e: ReactMouseEvent, items: MenuItem[]) => {
    e.preventDefault();
    setStartOpen(false);
    setMenu({ x: e.clientX, y: e.clientY, items });
  }, []);

  const backgroundMenu = useCallback(
    (e: ReactMouseEvent, dir: FsPath) =>
      showMenu(e, [
        { label: "Refresh", onClick: refresh },
        { sep: true },
        { label: "New", sub: newMenu(dir) },
        { sep: true },
        { label: "Open Command Prompt", onClick: () => launch("terminal") },
        { label: "Paint", onClick: () => launchApp("paint") },
      ]),
    [showMenu, refresh, newMenu, launch, launchApp]
  );

  const itemMenu = useCallback(
    (e: ReactMouseEvent, path: FsPath) =>
      showMenu(e, [
        { label: "Open", bold: true, onClick: () => openPath(path) },
        { sep: true },
        { label: "Rename", onClick: () => startRename(path) },
        { label: "Delete", onClick: () => deleteEntry(path) },
      ]),
    [showMenu, openPath, startRename, deleteEntry]
  );

  const closeMenu = useCallback(() => setMenu(null), []);

  const activate = useCallback(
    (id: string) => {
      if (id === "terminal" || id === "sketch") launch(id);
      else if (id === "paint") launchApp("paint");
      else if (id === "documents") launchApp("explorer", DOCUMENTS);
      else if (id === "resume") downloadResume();
      else if (id === "journey") openJourney();
    },
    [launch, launchApp, downloadResume, openJourney]
  );

  const icons: { id: string; label: string; art: ReactNode; title?: string }[] = [
    { id: "documents", label: "My Documents", art: <FolderIcon /> },
    { id: "terminal", label: "Terminal", art: <TerminalIcon /> },
    { id: "sketch", label: "Sketchbook", art: <SketchIcon /> },
    { id: "paint", label: "Paint", art: <PaintIcon /> },
    {
      id: "resume",
      label: "Resume.pdf",
      art: <ResumeIcon />,
      title: resume.available ? undefined : "Resume is coming soon",
    },
    { id: "journey", label: "Journey", art: <JourneyIcon /> },
  ];

  const desktopEntries = fs.list(DESKTOP) ?? [];

  const titleOf = (id: WinId): string => {
    switch (id) {
      case "terminal":
        return "Command Prompt";
      case "sketch":
        return "Portrait.exe - Sketchbook";
      case "paint":
        return `${paintDoc.path ? paintDoc.path[paintDoc.path.length - 1] : "untitled"} - Paint`;
      case "notepad":
        return `${notepadPath ? notepadPath[notepadPath.length - 1] : "Untitled"} - Notepad`;
      case "explorer":
        return explorerPath.length ? explorerPath[explorerPath.length - 1]! : "Local Disk (C:)";
    }
  };

  const taskIcon = (id: WinId): ReactNode => {
    switch (id) {
      case "terminal":
        return <TerminalIcon />;
      case "sketch":
        return <SketchIcon />;
      case "paint":
        return <PaintIcon />;
      case "notepad":
        return <NotepadIcon />;
      case "explorer":
        return <FolderIcon />;
    }
  };

  const taskWins = WIN_IDS.filter((id) => wins[id].open);

  return (
    <div
      className={`${styles.inside} ${open ? styles.on : ""}`}
      data-phase={phase}
      aria-hidden={!open}
    >
      <div className={styles.bootScreen} aria-hidden="true">
        <div className={styles.bootLogo}>
          <StartFlag />
          <div>
            <small>Microsoft</small>
            <b>
              Windows<sup>xp</sup>
            </b>
            <em>Professional</em>
          </div>
        </div>
        <div className={styles.bootBar}>
          <i />
        </div>
      </div>
      <div className={styles.wall}>
        <Image
          src="/wallpaper-bliss.jpg"
          alt=""
          fill
          sizes="100vw"
          unoptimized
          priority
          className={styles.wallImg}
        />
      </div>

      <div
        className={styles.desktop}
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) {
            setSelected(null);
            setStartOpen(false);
          }
        }}
        onContextMenu={(e) => {
          if (e.target === e.currentTarget) backgroundMenu(e, DESKTOP);
          else e.preventDefault();
        }}
      >
        <div
          className={`${styles.icons} ${refreshing ? styles.refreshing : ""}`}
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelected(null);
              setStartOpen(false);
            }
          }}
          onContextMenu={(e) => {
            if (e.target === e.currentTarget) backgroundMenu(e, DESKTOP);
          }}
        >
          {icons.map((ic) => (
            <button
              key={ic.id}
              type="button"
              title={ic.title}
              className={`${styles.icon} ${selected === ic.id ? styles.sel : ""}`}
              onClick={() => {
                setSelected(ic.id);
                if (isCoarse()) activate(ic.id);
              }}
              onDoubleClick={() => activate(ic.id)}
              onContextMenu={(e) => {
                e.stopPropagation();
                setSelected(ic.id);
                showMenu(e, [{ label: "Open", bold: true, onClick: () => activate(ic.id) }]);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") activate(ic.id);
              }}
            >
              <span className={styles.art}>{ic.art}</span>
              <span className={styles.lbl}>{ic.label}</span>
            </button>
          ))}
          {desktopEntries.map(({ name, node }) => {
            const path = [...DESKTOP, name];
            const key = pathKey(path);
            return (
              <FsItem
                key={name}
                name={name}
                art={iconFor(name, node)}
                classes={iconClasses}
                selected={selected === key}
                renaming={renaming === key}
                onSelect={() => setSelected(key)}
                onOpen={() => openPath(path)}
                onContext={(e) => itemMenu(e, path)}
                onRename={(next) => commitRename(path, next)}
                onDelete={() => deleteEntry(path)}
                onStartRename={() => startRename(path)}
              />
            );
          })}
        </div>

        <div ref={termWinRef} className={styles.slot}>
          <XPWindow
            id="terminal"
            title={titleOf("terminal")}
            state={wins.terminal}
            zIndex={10 + order.indexOf("terminal")}
            front={front === "terminal"}
            onFocus={onWinFocus}
            onChange={patchWin}
            icon={<TerminalIcon />}
          >
            <Terminal
              active={open && phase === "desktop"}
              fs={fs}
              onExit={onClose}
              playSketch={() => sketchbookRef.current?.play()}
              openPhotoPicker={() => sketchbookRef.current?.openPicker()}
              launchApp={launchApp}
              refresh={refresh}
            />
          </XPWindow>
        </div>

        <XPWindow
          id="sketch"
          title={titleOf("sketch")}
          state={wins.sketch}
          zIndex={10 + order.indexOf("sketch")}
          front={front === "sketch"}
          onFocus={onWinFocus}
          onChange={patchWin}
          icon={<SketchIcon />}
        >
          <Sketchbook ref={sketchbookRef} fs={fs} />
        </XPWindow>

        {wins.paint.open && (
          <XPWindow
            id="paint"
            title={titleOf("paint")}
            state={wins.paint}
            zIndex={10 + order.indexOf("paint")}
            front={front === "paint"}
            onFocus={onWinFocus}
            onChange={patchWin}
            icon={<PaintIcon />}
          >
            <Paint key={paintDoc.n} fs={fs} path={paintDoc.path} saveDir={DESKTOP} />
          </XPWindow>
        )}

        {wins.notepad.open && notepadPath && (
          <XPWindow
            id="notepad"
            title={titleOf("notepad")}
            state={wins.notepad}
            zIndex={10 + order.indexOf("notepad")}
            front={front === "notepad"}
            onFocus={onWinFocus}
            onChange={patchWin}
            icon={<NotepadIcon />}
          >
            <Notepad key={pathKey(notepadPath)} fs={fs} path={notepadPath} />
          </XPWindow>
        )}

        {wins.explorer.open && (
          <XPWindow
            id="explorer"
            title={titleOf("explorer")}
            state={wins.explorer}
            zIndex={10 + order.indexOf("explorer")}
            front={front === "explorer"}
            onFocus={onWinFocus}
            onChange={patchWin}
            icon={<FolderIcon />}
          >
            <Explorer
              fs={fs}
              path={explorerPath}
              selected={selected}
              renaming={renaming}
              onNavigate={setExplorerPath}
              onOpen={openPath}
              onSelect={setSelected}
              onBackground={(e) => backgroundMenu(e, explorerPath)}
              onItemContext={itemMenu}
              onRename={commitRename}
              onDelete={deleteEntry}
              onStartRename={startRename}
              onRefresh={refresh}
            />
          </XPWindow>
        )}

        <div className={styles.balloon}>
          <b>Welcome to {site.name.split(" ")[0]}&apos;s PC</b>
          <small>Right-click the desktop, or type help in the prompt</small>
        </div>
      </div>

      {menu && <ContextMenu x={menu.x} y={menu.y} items={menu.items} onClose={closeMenu} />}
      {startOpen && (
        <div className={styles.menu} role="menu">
          <div className={styles.menuHead}>
            <span className={styles.avatar}>N</span>
            <b>{site.name}</b>
          </div>
          <div className={styles.menuBody}>
            <div className={styles.menuLeft}>
              <button type="button" role="menuitem" onClick={() => launch("terminal")}>
                <span className={styles.mIcon}>
                  <TerminalIcon />
                </span>
                <span>
                  <b>Terminal</b>
                  <small>Command Prompt</small>
                </span>
              </button>
              <button type="button" role="menuitem" onClick={() => launch("sketch")}>
                <span className={styles.mIcon}>
                  <SketchIcon />
                </span>
                <span>
                  <b>Sketchbook</b>
                  <small>Watch the portrait</small>
                </span>
              </button>
              <button type="button" role="menuitem" onClick={() => launchApp("paint")}>
                <span className={styles.mIcon}>
                  <PaintIcon />
                </span>
                <span>
                  <b>Paint</b>
                  <small>Draw something</small>
                </span>
              </button>
              <button type="button" role="menuitem" onClick={() => launchApp("notepad")}>
                <span className={styles.mIcon}>
                  <NotepadIcon />
                </span>
                <span>
                  <b>Notepad</b>
                  <small>New text document</small>
                </span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => launchApp("explorer", DOCUMENTS)}
              >
                <span className={styles.mIcon}>
                  <FolderIcon />
                </span>
                <span>
                  <b>My Documents</b>
                  <small>Browse files</small>
                </span>
              </button>
            </div>
            <div className={styles.menuRight}>
              <button
                type="button"
                role="menuitem"
                disabled={!resume.available}
                onClick={() => {
                  downloadResume();
                  setStartOpen(false);
                }}
              >
                Resume.pdf
              </button>
              <button type="button" role="menuitem" onClick={openJourney}>
                Journey
              </button>
            </div>
          </div>
          <div className={styles.menuFoot}>
            <button type="button" onClick={onClose}>
              <span className={styles.logoff} aria-hidden="true" />
              Log Off
            </button>
          </div>
        </div>
      )}

      <div className={styles.taskbar}>
        <button
          type="button"
          className={`${styles.start} ${startOpen ? styles.startOn : ""}`}
          onClick={() => setStartOpen((v) => !v)}
          aria-expanded={startOpen}
        >
          <StartFlag />
          <span>start</span>
        </button>
        <div className={styles.tasks}>
          {taskWins.map((id) => (
            <button
              key={id}
              type="button"
              className={`${styles.task} ${front === id && !wins[id].min ? styles.taskOn : ""}`}
              onClick={() => toggleTask(id)}
            >
              <span className={styles.taskIcon}>{taskIcon(id)}</span>
              <span className={styles.taskText}>{titleOf(id)}</span>
            </button>
          ))}
        </div>
        <div className={styles.tray}>
          <button type="button" className={styles.back2desk} onClick={onClose}>
            ← Back to desk
          </button>
          <span className={styles.clock}>{clock}</span>
        </div>
      </div>
    </div>
  );
}
