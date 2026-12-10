"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/data/content";
import { useTheme } from "@/contexts/ThemeContext";
import { useDoodle } from "@/hooks/useDoodle";
import { useSound } from "@/hooks/useSound";
import { ToolToggle } from "@/components/ToolToggle/ToolToggle";
import type { DoodleTool } from "@/components/ToolToggle/ToolToggle";
import { useResume } from "@/hooks/useResume";
import { scrollToSection } from "@/lib/scroll";
import styles from "./Footer.module.css";

function strokeColorForTheme(theme: "dark" | "light"): string {
  return theme === "light" ? "26,27,30" : "229,226,214";
}

function LocalClock() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => {
      try {
        setTime(
          new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour12: false })
        );
      } catch {
        setTime(new Date().toLocaleTimeString("en-GB", { hour12: false }));
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <div className={styles.clock}>{time ?? "--:--:--"}</div>;
}

export function Footer() {
  const { theme } = useTheme();
  const sound = useSound();
  const resume = useResume();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const giantRef = useRef<HTMLDivElement>(null);
  const swooshRef = useRef<SVGSVGElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [tool, setTool] = useState<DoodleTool>("draw");

  const getStrokeColor = useCallback(() => strokeColorForTheme(theme), [theme]);
  const doodle = useDoodle(canvasRef, {
    getStrokeColor,
    touchActivation: "always",
    onStroke: (speed) => sound.scratch(speed),
    tool,
  });

  useEffect(() => {
    const el = giantRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setRevealed(true)),
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <footer id="footer" className={`${styles.ft} ${tool === "erase" ? styles.erasing : ""}`}>
      <canvas
        ref={canvasRef}
        className={styles.doodle}
        onPointerDown={(e) => {
          sound.ensure();
          doodle.onPointerDown(e);
        }}
        onPointerMove={doodle.onPointerMove}
        onPointerUp={doodle.onPointerUp}
        aria-hidden="true"
      />
      <div className={styles.inner}>
        <div className={styles.top}>
          <span className="mono">✎ This page is a sketchpad. Drag anywhere to doodle.</span>
          <ToolToggle
            tool={tool}
            onToggle={() => {
              sound.ensure();
              setTool((t) => (t === "draw" ? "erase" : "draw"));
            }}
          />
        </div>

        <div className={`${styles.giant} ${revealed ? styles.in : ""}`} ref={giantRef}>
          <span>Nitin</span>
          <span>Pandey</span>
        </div>
        <svg
          className={`${styles.swoosh} ${revealed ? styles.in : ""}`}
          ref={swooshRef}
          viewBox="0 0 560 36"
        >
          <path d="M4 26C90 6 170 4 250 14S420 34 556 8" />
        </svg>

        <div className={styles.cols}>
          <div>
            <h5>Local time</h5>
            <LocalClock />
            <small>{site.city} · IST (UTC+5:30)</small>
          </div>
          <div>
            <h5>Elsewhere</h5>
            <div>
              {site.links.map((link) => (
                <a key={link.label} target="_blank" rel="noopener noreferrer" href={link.href}>
                  {link.label} ↗
                </a>
              ))}
            </div>
          </div>
          <div>
            <h5>Say hello</h5>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a>
            {resume.available && (
              <a href={site.resumePath} download="Nitin-Pandey-Resume.pdf">
                Download resume ↓
              </a>
            )}
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("contact", { center: true });
              }}
            >
              write a letter ✎
            </a>
          </div>
          <div>
            <h5>Navigate</h5>
            <a
              href="#desk"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              ↑ back to the desk
            </a>
            <a
              href="#journey"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("journey", { center: true });
              }}
            >
              the journey
            </a>
          </div>
        </div>
        <div className={styles.end}>© 2026 {site.name}</div>
      </div>
    </footer>
  );
}
