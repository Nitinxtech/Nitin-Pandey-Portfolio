"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { Terminal } from "@/components/Terminal/Terminal";
import { Sketchbook } from "@/components/Sketchbook/Sketchbook";
import type { SketchbookHandle } from "@/components/Sketchbook/Sketchbook";
import { useResume } from "@/hooks/useResume";
import { scrollToSection } from "@/lib/scroll";
import { site } from "@/data/content";
import styles from "./InsideComputer.module.css";

export interface InsideComputerProps {
  open: boolean;
  onClose: () => void;
}

type WinId = "terminal" | "sketch";

interface WinState {
  open: boolean;
  min: boolean;
  max: boolean;
  dx: number;
  dy: number;
}

const INITIAL: Record<WinId, WinState> = {
  terminal: { open: true, min: false, max: false, dx: 0, dy: 0 },
  sketch: { open: true, min: false, max: false, dx: 0, dy: 0 },
};

const TITLES: Record<WinId, string> = {
  terminal: "Command Prompt",
  sketch: "Portrait.exe - Sketchbook",
};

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
  state: WinState;
  zIndex: number;
  front: boolean;
  onFocus: (id: WinId) => void;
  onChange: (id: WinId, patch: Partial<WinState>) => void;
  icon: ReactNode;
  children: ReactNode;
}

function XPWindow({ id, state, zIndex, front, onFocus, onChange, icon, children }: XPWindowProps) {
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
    id === "terminal" ? styles.winTerm : styles.winSketch,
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
        <span className={styles.tText}>{TITLES[id]}</span>
        <button
          type="button"
          className={styles.wBtn}
          onClick={() => onChange(id, { min: true })}
          aria-label={`Minimize ${TITLES[id]}`}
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
          aria-label={`Maximize ${TITLES[id]}`}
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
          aria-label={`Close ${TITLES[id]}`}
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
  const [order, setOrder] = useState<WinId[]>(["sketch", "terminal"]);
  const [startOpen, setStartOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !open) return;
      if (startOpen) setStartOpen(false);
      else onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, startOpen]);

  const activate = useCallback(
    (id: string) => {
      if (id === "terminal" || id === "sketch") launch(id);
      else if (id === "resume") downloadResume();
      else if (id === "journey") openJourney();
    },
    [launch, downloadResume, openJourney]
  );

  const icons: { id: string; label: string; art: ReactNode; title?: string }[] = [
    { id: "terminal", label: "Terminal", art: <TerminalIcon /> },
    { id: "sketch", label: "Sketchbook", art: <SketchIcon /> },
    {
      id: "resume",
      label: "Resume.pdf",
      art: <ResumeIcon />,
      title: resume.available ? undefined : "Resume is coming soon",
    },
    { id: "journey", label: "Journey", art: <JourneyIcon /> },
  ];

  const taskWins = (["terminal", "sketch"] as WinId[]).filter((id) => wins[id].open);

  return (
    <div className={`${styles.inside} ${open ? styles.on : ""}`} aria-hidden={!open}>
      <div className={styles.wall}>
        <Image
          src="/wallpaper-bliss.png"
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
      >
        <div className={styles.icons}>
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
              onKeyDown={(e) => {
                if (e.key === "Enter") activate(ic.id);
              }}
            >
              <span className={styles.art}>{ic.art}</span>
              <span className={styles.lbl}>{ic.label}</span>
            </button>
          ))}
        </div>

        <div ref={termWinRef} className={styles.slot}>
          <XPWindow
            id="terminal"
            state={wins.terminal}
            zIndex={10 + order.indexOf("terminal")}
            front={front === "terminal"}
            onFocus={onWinFocus}
            onChange={patchWin}
            icon={<TerminalIcon />}
          >
            <Terminal
              active={open}
              onExit={onClose}
              playSketch={() => sketchbookRef.current?.play()}
              openPhotoPicker={() => sketchbookRef.current?.openPicker()}
            />
          </XPWindow>
        </div>

        <XPWindow
          id="sketch"
          state={wins.sketch}
          zIndex={10 + order.indexOf("sketch")}
          front={front === "sketch"}
          onFocus={onWinFocus}
          onChange={patchWin}
          icon={<SketchIcon />}
        >
          <Sketchbook ref={sketchbookRef} />
        </XPWindow>

        <div className={styles.balloon}>
          <b>Welcome to {site.name.split(" ")[0]}&apos;s PC</b>
          <small>Double-click an icon, or type help in the prompt</small>
        </div>
      </div>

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
              <span className={styles.taskIcon}>
                {id === "terminal" ? <TerminalIcon /> : <SketchIcon />}
              </span>
              <span className={styles.taskText}>{TITLES[id]}</span>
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
