"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { site } from "@/data/content";
import { useTheme } from "@/contexts/ThemeContext";
import { useDraggable } from "@/hooks/useDraggable";
import { useDoodle } from "@/hooks/useDoodle";
import { useSound } from "@/hooks/useSound";
import { FourArrowIcon } from "@/components/icons/FourArrowIcon";
import { InsideComputer } from "@/components/InsideComputer/InsideComputer";
import styles from "./Desk.module.css";

const TOUCH_HINT_KEY = "desk-touch-hint-shown";

function strokeColorForTheme(theme: "dark" | "light"): string {
  return theme === "light" ? "26,27,30" : "229,226,214";
}

function DeskClock() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const tick = () =>
      setTime(new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 1000 * 15);
    return () => clearInterval(id);
  }, []);
  return <span className={styles.tbClock}>{time ?? "9:41 AM"}</span>;
}

interface DragMeLabelProps {
  text?: string;
}

function DragMeLabel({ text = "drag me" }: DragMeLabelProps) {
  return (
    <span className={styles.dragHint}>
      <FourArrowIcon /> {text}
    </span>
  );
}

export function Desk() {
  const { theme } = useTheme();
  const sound = useSound();
  const roomRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [insideOpen, setInsideOpen] = useState(false);
  const [pulseHint, setPulseHint] = useState(() => {
    if (typeof window === "undefined") return false;
    if (!window.matchMedia("(pointer: coarse)").matches) return false;
    try {
      return localStorage.getItem(TOUCH_HINT_KEY) !== "1";
    } catch {
      return false;
    }
  });

  const getStrokeColor = useCallback(() => strokeColorForTheme(theme), [theme]);
  const doodle = useDoodle(canvasRef, {
    getStrokeColor,
    touchActivation: "toggle",
    onStroke: (speed) => sound.scratch(speed),
  });

  const openTerminal = useCallback(() => {
    sound.ensure();
    sound.whoosh();
    setInsideOpen(true);
  }, [sound]);

  const closeTerminal = useCallback(() => {
    sound.whoosh();
    setInsideOpen(false);
  }, [sound]);

  const monitor = useDraggable({
    ignoreTouch: true,
    onActivate: openTerminal,
    onDragStart: () => {
      sound.ensure();
      sound.tap();
    },
    onDragEnd: () => sound.thunk(),
  });
  const keyboard = useDraggable({
    onActivate: () => {
      sound.ensure();
      sound.key();
    },
    onDragStart: () => {
      sound.ensure();
      sound.tap();
    },
    onDragEnd: () => sound.thunk(),
  });
  const mouseItem = useDraggable({
    onActivate: () => {
      sound.ensure();
      sound.tap();
    },
    onDragStart: () => {
      sound.ensure();
      sound.tap();
    },
    onDragEnd: () => sound.thunk(),
  });
  const mug = useDraggable({
    onActivate: () => {
      sound.ensure();
      sound.clink();
    },
    onDragStart: () => {
      sound.ensure();
      sound.tap();
    },
    onDragEnd: () => sound.thunk(),
  });

  useEffect(() => {
    if (!pulseHint) return;
    const id = setTimeout(() => {
      setPulseHint(false);
      try {
        localStorage.setItem(TOUCH_HINT_KEY, "1");
      } catch {
        // ignore
      }
    }, 3700);
    return () => clearTimeout(id);
  }, [pulseHint]);

  const resetDesk = useCallback(() => {
    monitor.reset();
    keyboard.reset();
    mouseItem.reset();
    mug.reset();
    sound.ensure();
    sound.tap();
  }, [monitor, keyboard, mouseItem, mug, sound]);

  const boot = useCallback(() => {
    openTerminal();
  }, [openTerminal]);

  const monitorKeyDown = useCallback(
    (e: ReactKeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openTerminal();
        return;
      }
      monitor.onKeyDown(e);
    },
    [monitor, openTerminal]
  );

  return (
    <section id="desk" className={styles.desk} aria-label="Desk">
      <div className={styles.room} ref={roomRef}>
        <canvas
          ref={canvasRef}
          className={`${styles.doodleLayer} ${doodle.drawMode ? styles.drawOn : ""}`}
          style={{ touchAction: doodle.touchAction }}
          onPointerDown={(e) => {
            sound.ensure();
            doodle.onPointerDown(e);
          }}
          onPointerMove={doodle.onPointerMove}
          onPointerUp={doodle.onPointerUp}
          aria-hidden="true"
        />
        <div className={styles.dsk} aria-hidden="true" />
        <div className={styles.dgrid}>
          <div className={styles.copy} data-testid="desk-copy">
            <div className={`mono ${styles.copyMono}`}>Portfolio · 2026 · {site.city}</div>
            <h1 className={styles.heading}>
              Nitin
              <br />
              Pandey<i>.</i>
            </h1>
            <div className={styles.role}>{site.role}</div>
            <p>
              I build web and mobile products and the systems underneath them. This desk holds my
              archive. Switch the old computer on and talk to it.
            </p>
            <button type="button" className={styles.boot} onClick={boot}>
              Boot the terminal <span>↗</span>
            </button>
          </div>

          <div className={styles.stage}>
            <div className={styles.pc}>
              <div
                className={`${styles.part} ${styles.pMon} ${monitor.dragging ? styles.dragging : ""}`}
                role="button"
                tabIndex={0}
                aria-label="Switch on the computer and open its terminal. Draggable, arrow keys move it."
                style={{ transform: `translate(${monitor.offset.x}px, ${monitor.offset.y}px)` }}
                onPointerDown={monitor.onPointerDown}
                onPointerMove={monitor.onPointerMove}
                onPointerUp={monitor.onPointerUp}
                onPointerCancel={monitor.onPointerCancel}
                onKeyDown={monitorKeyDown}
              >
                <span className={styles.ring} aria-hidden="true" />
                <DragMeLabel />
                <div className={styles.liftWrap}>
                  <div className={styles.mon} ref={screenRef}>
                    <div className={styles.bez}>
                      <div className={styles.scr}>
                        <BlissWallpaper />
                        <div className={styles.icons}>
                          <div className={styles.ic}>
                            <b>&gt;_</b>Terminal
                          </div>
                          <div className={styles.ic}>
                            <b className={styles.icPen}>✎</b>Sketchbook
                          </div>
                        </div>
                        <div className={styles.bln}>
                          <b>Terminal is ready</b>
                          <small>Click anywhere to log in</small>
                        </div>
                        <div className={styles.tb}>
                          <span className={styles.tbStart}>start</span>
                          <DeskClock />
                        </div>
                      </div>
                    </div>
                    <div className={styles.hw}>
                      <span className={styles.hwLogo}>
                        Graphite
                        <i />
                      </span>
                      <span className={styles.mdl}>MODEL 17″</span>
                      <div className={styles.hr}>
                        <span className={styles.led} />
                        <span className={styles.btn2} />
                        <span className={styles.btn2} />
                      </div>
                    </div>
                  </div>
                  <div className={styles.neck} />
                  <div className={styles.footStand} />
                </div>
              </div>

              <div
                className={`${styles.part} ${styles.pKb} ${keyboard.dragging ? styles.dragging : ""} ${pulseHint ? styles.pulse : ""}`}
                role="button"
                tabIndex={0}
                aria-label="Keyboard. Click for a clack, drag to move, arrow keys to nudge."
                style={{ transform: `translate(${keyboard.offset.x}px, ${keyboard.offset.y}px)` }}
                onPointerDown={keyboard.onPointerDown}
                onPointerMove={keyboard.onPointerMove}
                onPointerUp={keyboard.onPointerUp}
                onPointerCancel={keyboard.onPointerCancel}
                onKeyDown={keyboard.onKeyDown}
              >
                <span className={styles.ring} aria-hidden="true" />
                <DragMeLabel />
                <div className={styles.liftWrap}>
                  <div className={styles.kbBase}>
                    {Array.from({ length: 42 }).map((_, i) => (
                      <i key={i} />
                    ))}
                    <i className={styles.kbSpace} />
                  </div>
                </div>
              </div>

              <div
                className={`${styles.part} ${styles.pMouse} ${mouseItem.dragging ? styles.dragging : ""} ${pulseHint ? styles.pulse : ""}`}
                role="button"
                tabIndex={0}
                aria-label="Mouse. Click for a click, drag to move, arrow keys to nudge."
                style={{ transform: `translate(${mouseItem.offset.x}px, ${mouseItem.offset.y}px)` }}
                onPointerDown={mouseItem.onPointerDown}
                onPointerMove={mouseItem.onPointerMove}
                onPointerUp={mouseItem.onPointerUp}
                onPointerCancel={mouseItem.onPointerCancel}
                onKeyDown={mouseItem.onKeyDown}
              >
                <span className={styles.ring} aria-hidden="true" />
                <DragMeLabel />
                <div className={styles.liftWrap}>
                  <div className={styles.mouseBody} />
                </div>
              </div>

              <div
                className={`${styles.part} ${styles.pMug} ${mug.dragging ? styles.dragging : ""} ${pulseHint ? styles.pulse : ""}`}
                role="button"
                tabIndex={0}
                aria-label="Coffee mug. Click for a clink, drag to move, arrow keys to nudge."
                style={{ transform: `translate(${mug.offset.x}px, ${mug.offset.y}px)` }}
                onPointerDown={mug.onPointerDown}
                onPointerMove={mug.onPointerMove}
                onPointerUp={mug.onPointerUp}
                onPointerCancel={mug.onPointerCancel}
                onKeyDown={mug.onKeyDown}
              >
                <span className={styles.ring} aria-hidden="true" />
                <DragMeLabel />
                <div className={styles.liftWrap}>
                  <div className={styles.steam} aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </div>
                  <div className={styles.mugBody} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={`${styles.hint} mono`}>
          <span>
            scroll for my journey ↓ &nbsp;·&nbsp; everything on the desk can be dragged, and the
            background can be doodled on
          </span>
        </div>
      </div>

      <button type="button" className={styles.resetDesk} onClick={resetDesk}>
        Reset desk
      </button>
      <div className={styles.toolbarRight}>
        <button
          type="button"
          className={styles.drawToggle}
          aria-pressed={doodle.drawMode}
          onClick={() => doodle.setDrawMode(!doodle.drawMode)}
        >
          ✎ Draw
        </button>
        <button type="button" className={styles.eraseBtn} onClick={doodle.clear}>
          Erase
        </button>
      </div>

      <InsideComputer open={insideOpen} onClose={closeTerminal} />
    </section>
  );
}

function BlissWallpaper() {
  return (
    <svg
      className={styles.wp}
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="deskSkyGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a56d6" />
          <stop offset=".5" stopColor="#4d98f0" />
          <stop offset="1" stopColor="#c3e2fb" />
        </linearGradient>
        <linearGradient id="deskHillGradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a6ec45" />
          <stop offset=".45" stopColor="#52ba1b" />
          <stop offset="1" stopColor="#1e6c0d" />
        </linearGradient>
        <linearGradient id="deskFieldGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#43a416" />
          <stop offset="1" stopColor="#1b5a0a" />
        </linearGradient>
        <filter id="deskCloudBlur">
          <feGaussianBlur stdDeviation="3.4" />
        </filter>
      </defs>
      <rect width="400" height="300" fill="url(#deskSkyGradient)" />
      <g fill="#fff" filter="url(#deskCloudBlur)" opacity=".95">
        <ellipse cx="70" cy="58" rx="40" ry="11" />
        <ellipse cx="108" cy="50" rx="28" ry="9" />
        <ellipse cx="232" cy="46" rx="46" ry="12" />
        <ellipse cx="305" cy="68" rx="38" ry="10" />
        <ellipse cx="338" cy="40" rx="30" ry="8" />
        <ellipse cx="176" cy="92" rx="34" ry="7" />
        <ellipse cx="20" cy="104" rx="30" ry="7" />
        <ellipse cx="270" cy="120" rx="44" ry="6" />
        <ellipse cx="190" cy="132" rx="46" ry="5" />
      </g>
      <path
        d="M-10 238 C40 176 120 138 212 136 C300 134 372 172 410 202 L410 300 L-10 300Z"
        fill="url(#deskHillGradient)"
      />
      <path
        d="M-10 256 C90 232 250 240 410 264 L410 300 L-10 300Z"
        fill="url(#deskFieldGradient)"
      />
    </svg>
  );
}
