"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import Image from "next/image";
import { site } from "@/data/content";
import { useTheme } from "@/contexts/ThemeContext";
import { useDraggable } from "@/hooks/useDraggable";
import type { UseDraggableResult } from "@/hooks/useDraggable";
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

interface DeskPartProps {
  className: string;
  label: string;
  drag: UseDraggableResult;
  animate: boolean;
  pulse?: boolean;
  onKeyDown?: (e: ReactKeyboardEvent) => void;
  children: ReactNode;
}

/**
 * One draggable desk object. Hover/focus shows a silhouette-following glow, a
 * 2px lift and a round four-arrow icon; the first hover also plays a short
 * wiggle. A plain click is never triggered by a drag (see useDraggable).
 */
function DeskPart({ className, label, drag, animate, pulse, onKeyDown, children }: DeskPartProps) {
  const [wiggled, setWiggled] = useState(false);
  const classes = [
    styles.part,
    className,
    drag.dragging ? styles.dragging : "",
    animate ? styles.animating : "",
    wiggled ? styles.wiggle : "",
    pulse ? styles.pulse : "",
  ].join(" ");

  return (
    <div
      className={classes}
      role="button"
      tabIndex={0}
      aria-label={label}
      style={{ transform: `translate(${drag.offset.x}px, ${drag.offset.y}px)` }}
      onPointerDown={(e) => {
        setWiggled(false);
        requestAnimationFrame(() => setWiggled(true));
        drag.onPointerDown(e);
      }}
      onPointerMove={drag.onPointerMove}
      onPointerUp={drag.onPointerUp}
      onPointerCancel={drag.onPointerCancel}
      onKeyDown={onKeyDown ?? drag.onKeyDown}
    >
      <span className={styles.contact} aria-hidden="true" />
      <div
        className={styles.lift}
        onAnimationEnd={(e) => {
          if (e.target === e.currentTarget) setWiggled(false);
        }}
      >
        {children}
      </div>
      <span className={styles.grab} aria-hidden="true">
        <FourArrowIcon />
      </span>
    </div>
  );
}

export function Desk() {
  const { theme } = useTheme();
  const sound = useSound();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [insideOpen, setInsideOpen] = useState(false);
  const [animating, setAnimating] = useState(false);
  const animTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Touch devices get a one-time pulse hint. Read after hydration so the
  // server and first client render agree.
  const [pulseHint, setPulseHint] = useState(false);
  useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    let shown = true;
    try {
      shown = localStorage.getItem(TOUCH_HINT_KEY) === "1";
    } catch {
      shown = true;
    }
    if (shown) return;
    const start = setTimeout(() => setPulseHint(true), 0);
    return () => clearTimeout(start);
  }, []);

  const getStrokeColor = useCallback(() => strokeColorForTheme(theme), [theme]);
  const doodle = useDoodle(canvasRef, {
    getStrokeColor,
    touchActivation: "longpress",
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

  const dragSounds = {
    onDragStart: () => {
      sound.ensure();
      sound.tap();
    },
    onDragEnd: () => sound.thunk(),
  };
  const monitor = useDraggable({ ignoreTouch: true, onActivate: openTerminal, ...dragSounds });
  const keyboard = useDraggable({
    onActivate: () => {
      sound.ensure();
      sound.key();
    },
    ...dragSounds,
  });
  const mouseItem = useDraggable({
    onActivate: () => {
      sound.ensure();
      sound.tap();
    },
    ...dragSounds,
  });
  const mug = useDraggable({
    onActivate: () => {
      sound.ensure();
      sound.clink();
    },
    ...dragSounds,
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

  useEffect(
    () => () => {
      if (animTimer.current) clearTimeout(animTimer.current);
    },
    []
  );

  /** Animate every item back to its start position and wipe the doodles. */
  const resetDesk = useCallback(() => {
    sound.ensure();
    sound.tap();
    setAnimating(true);
    monitor.reset();
    keyboard.reset();
    mouseItem.reset();
    mug.reset();
    doodle.clear();
    if (animTimer.current) clearTimeout(animTimer.current);
    animTimer.current = setTimeout(() => setAnimating(false), 650);
  }, [monitor, keyboard, mouseItem, mug, doodle, sound]);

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
      <div className={styles.room}>
        <div className={styles.dsk} aria-hidden="true" />
        <canvas
          ref={canvasRef}
          className={styles.doodleLayer}
          onPointerDown={(e) => {
            sound.ensure();
            if (e.pointerType !== "touch") e.preventDefault();
            window.getSelection()?.removeAllRanges();
            doodle.onPointerDown(e);
          }}
          onPointerMove={doodle.onPointerMove}
          onPointerUp={doodle.onPointerUp}
          onPointerCancel={doodle.onPointerCancel}
          aria-hidden="true"
        />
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
            <button type="button" className={styles.boot} onClick={openTerminal}>
              Boot the terminal <span>↗</span>
            </button>
          </div>

          <div className={styles.stage}>
            <div className={styles.pc}>
              <div className={styles.pad} aria-hidden="true" />

              <DeskPart
                className={styles.pMon}
                label="Switch on the computer and open its terminal. Draggable, arrow keys move it."
                drag={monitor}
                animate={animating}
                onKeyDown={monitorKeyDown}
              >
                <div className={styles.mon}>
                  <div className={styles.screen}>
                    <Wallpaper />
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
                      <span className={styles.orb} aria-hidden="true">
                        <span className={styles.orbFlag}>
                          <i />
                          <i />
                          <i />
                          <i />
                        </span>
                      </span>
                      <span className={styles.tbBtn} aria-hidden="true">
                        &gt;_
                      </span>
                      <span className={styles.tbBtn} aria-hidden="true">
                        ✎
                      </span>
                      <DeskClock />
                    </div>
                  </div>
                  <div className={styles.chin}>
                    <span className={styles.brand}>Graphite</span>
                    <span className={styles.model}>MODEL 17″</span>
                    <span className={styles.power}>
                      <span className={styles.led} />
                      <span className={styles.pbtn} />
                    </span>
                  </div>
                </div>
                <div className={styles.neck} />
                <div className={styles.footStand} />
              </DeskPart>

              <DeskPart
                className={styles.pKb}
                label="Keyboard. Click for a clack, drag to move, arrow keys to nudge."
                drag={keyboard}
                animate={animating}
                pulse={pulseHint}
              >
                <div className={styles.kbBase}>
                  {Array.from({ length: 36 }).map((_, i) => (
                    <i key={i} className={i === 11 ? styles.kbAccent : undefined} />
                  ))}
                  <i />
                  <i />
                  <i className={styles.kbSpace} />
                  <i />
                  <i />
                </div>
              </DeskPart>

              <DeskPart
                className={styles.pMouse}
                label="Mouse. Click for a click, drag to move, arrow keys to nudge."
                drag={mouseItem}
                animate={animating}
                pulse={pulseHint}
              >
                <svg className={styles.cable} viewBox="0 0 30 26" aria-hidden="true">
                  {/* From the mouse's nose, up and left into the monitor base. */}
                  <path d="M0 26 C0 21.5 -4 20.2 -9 19.6 S-13.5 19 -14.5 18.4" />
                </svg>
                <div className={styles.mouseBody} />
              </DeskPart>

              <DeskPart
                className={styles.pMug}
                label="Coffee mug. Click for a clink, drag to move, arrow keys to nudge."
                drag={mug}
                animate={animating}
                pulse={pulseHint}
              >
                <div className={styles.steam} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>
                <div className={styles.mugBody} />
              </DeskPart>
            </div>
          </div>
        </div>

        <div className={`${styles.hint} mono`}>
          <span>
            scroll for my journey ↓
            <span className={styles.hintMore}>
              {" "}
              &nbsp;·&nbsp; everything on the desk can be dragged, and the background can be doodled
              on
            </span>
          </span>
        </div>
      </div>

      <button type="button" className={styles.resetDesk} onClick={resetDesk} aria-label="Erase">
        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M16.2 3.8a2 2 0 0 1 2.8 0l1.2 1.2a2 2 0 0 1 0 2.8L10.5 17.5l-5-5Z" />
          <path d="M5.5 12.5 3.8 14.2a2 2 0 0 0 0 2.8l2.7 2.7a2 2 0 0 0 1.4.6H20" />
          <path d="m8 9 7 7" />
        </svg>
        Erase
      </button>

      <InsideComputer open={insideOpen} onClose={closeTerminal} />
    </section>
  );
}

/**
 * The exact Windows XP "Bliss" image, served through next/image from
 * public/wallpaper-bliss.jpg. If the file is missing, the hand-drawn SVG
 * underneath stays visible.
 */
function Wallpaper() {
  const [failed, setFailed] = useState(false);
  return (
    <div className={styles.wp}>
      <BlissFallback />
      {!failed && (
        <Image
          className={styles.wpImg}
          src="/wallpaper-bliss.png"
          alt=""
          fill
          sizes="(max-width: 900px) 70vw, 440px"
          loading="eager"
          onError={() => setFailed(true)}
          // An image that failed before hydration never fires onError, so check it here too.
          ref={(img) => {
            if (img && img.complete && img.naturalWidth === 0) setFailed(true);
          }}
        />
      )}
    </div>
  );
}

function BlissFallback() {
  return (
    <svg
      className={styles.wpSvg}
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="deskSkyGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1559d8" />
          <stop offset=".45" stopColor="#3f8ae8" />
          <stop offset=".75" stopColor="#8fc0f2" />
          <stop offset="1" stopColor="#c9e3f8" />
        </linearGradient>
        <linearGradient id="deskHillGradient" x1=".1" y1="0" x2=".7" y2="1">
          <stop offset="0" stopColor="#8fdc2e" />
          <stop offset=".35" stopColor="#5cb81a" />
          <stop offset=".75" stopColor="#2f8a10" />
          <stop offset="1" stopColor="#1d6a0a" />
        </linearGradient>
        <linearGradient id="deskFieldGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f8a10" />
          <stop offset="1" stopColor="#164f08" />
        </linearGradient>
        <filter id="deskCloudBlur" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <rect width="400" height="300" fill="url(#deskSkyGradient)" />
      <g fill="#fff" filter="url(#deskCloudBlur)">
        <ellipse cx="85" cy="42" rx="52" ry="9" opacity=".9" />
        <ellipse cx="60" cy="30" rx="30" ry="8" opacity=".8" />
        <ellipse cx="270" cy="34" rx="66" ry="13" opacity=".95" />
        <ellipse cx="340" cy="52" rx="42" ry="8" opacity=".85" />
        <ellipse cx="200" cy="76" rx="48" ry="6" opacity=".7" />
        <ellipse cx="330" cy="92" rx="40" ry="5" opacity=".55" />
        <ellipse cx="40" cy="104" rx="38" ry="5" opacity=".5" />
      </g>
      <path
        d="M-10 214 C40 166 120 128 205 126 C290 124 360 160 410 196 L410 300 L-10 300Z"
        fill="url(#deskHillGradient)"
      />
      <path
        d="M-10 252 C110 226 270 230 410 258 L410 300 L-10 300Z"
        fill="url(#deskFieldGradient)"
      />
    </svg>
  );
}
