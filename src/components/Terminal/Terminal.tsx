"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, FormEvent } from "react";
import Image from "next/image";
import { useTheme } from "@/contexts/ThemeContext";
import { useSketchFace } from "@/contexts/SketchContext";
import { useSound } from "@/hooks/useSound";
import { useResume } from "@/hooks/useResume";
import { scrollToSection } from "@/lib/scroll";
import { SUGGESTED_COMMANDS, listCommandNames, runCommand } from "@/lib/terminal/commands";
import type { AppId, CommandContext, TerminalNode } from "@/lib/terminal/types";
import { formatPath } from "@/lib/terminal/vfs";
import type { FsPath, Vfs } from "@/lib/terminal/vfs";
import styles from "./Terminal.module.css";

interface OutputLine {
  id: number;
  node: TerminalNode;
}

interface EchoLine {
  id: number;
  text: string;
  prompt: string;
}

type DisplayLine = ({ type: "echo" } & EchoLine) | ({ type: "node" } & OutputLine);

export interface TerminalProps {
  active: boolean;
  fs: Vfs;
  onExit: () => void;
  playSketch: () => void;
  openPhotoPicker: () => void;
  launchApp: (app: AppId, path?: FsPath) => void;
  refresh: () => void;
}

function renderNode(node: TerminalNode, faceUrl: string | null) {
  switch (node.kind) {
    case "text":
      return (
        <div className={`${styles.ln} ${node.tone ? styles[node.tone] : ""}`}>{node.text}</div>
      );
    case "section":
      return <div className={`${styles.ln} ${styles.sec}`}>{node.title}</div>;
    case "bullets":
      return (
        <div className={styles.ln}>
          {node.items.map((item, i) => (
            <div key={i} className={styles.bullet}>
              ▸ {item}
            </div>
          ))}
        </div>
      );
    case "tags":
      return (
        <div className={`${styles.ln} ${styles.tagList}`}>
          {node.items.map((item, i) => (
            <i key={i}>{item}</i>
          ))}
        </div>
      );
    case "block":
      return (
        <div className={`${styles.ln} ${styles.blk}`}>
          <span className={styles.hl}>{node.title}</span>
          {node.subtitle && <span className={styles.dim}> · {node.subtitle}</span>}
          {node.meta && <div className={styles.dim}>{node.meta.join(" · ")}</div>}
          {node.lines?.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
          {node.bullets && (
            <div>
              {node.bullets.map((b, i) => (
                <div key={i} className={styles.bullet}>
                  ▸ {b}
                </div>
              ))}
            </div>
          )}
          {node.tags && (
            <div className={styles.tagList}>
              {node.tags.map((t, i) => (
                <i key={i}>{t}</i>
              ))}
            </div>
          )}
        </div>
      );
    case "help-table":
      return (
        <div className={`${styles.ln} ${styles.hlp}`}>
          {node.rows.map(([key, desc], i) => (
            <span key={`row-${i}`} style={{ display: "contents" }}>
              <span className={styles.hlpKey}>{key}</span>
              <span className={styles.dim}>{desc}</span>
            </span>
          ))}
        </div>
      );
    case "profile":
      return (
        <div className={`${styles.ln} ${styles.who}`}>
          {node.showPhoto && faceUrl && (
            <Image
              src={faceUrl}
              alt="graphite self-portrait"
              width={104}
              height={104}
              unoptimized
            />
          )}
          <div>
            {node.lines.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        </div>
      );
    case "links":
      return (
        <div className={`${styles.ln} ${styles.links}`}>
          {node.items.map((link, i) => (
            <div key={i}>
              {link.label} &nbsp;
              <a target="_blank" rel="noopener noreferrer" href={link.href}>
                {link.href.replace("https://", "")}
              </a>
            </div>
          ))}
        </div>
      );
    case "file-list":
      return (
        <div className={`${styles.ln} ${styles.fileList}`}>
          {node.files.map((f, i) => (
            <span key={i}>{f}</span>
          ))}
        </div>
      );
    default:
      return null;
  }
}

export function Terminal({
  active,
  fs,
  onExit,
  playSketch,
  openPhotoPicker,
  launchApp,
  refresh,
}: TerminalProps) {
  useSyncExternalStore(fs.subscribe, fs.getVersion, fs.getVersion);
  const prompt = `${formatPath(fs.cwd)}>`;
  const { toggle: toggleThemeOrigin, theme } = useTheme();
  const sound = useSound();
  const resume = useResume();
  const { faceUrl } = useSketchFace();
  const [lines, setLines] = useState<DisplayLine[]>([]);
  const [value, setValue] = useState("");
  const history = useRef<string[]>([]);
  const historyPointer = useRef(0);
  const idCounter = useRef(0);
  const bootedRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const mutedRef = useRef(sound.muted);
  useEffect(() => {
    mutedRef.current = sound.muted;
  }, [sound.muted]);

  const nextId = () => ++idCounter.current;

  const appendNodes = useCallback((nodes: TerminalNode[]) => {
    setLines((prev) => [
      ...prev,
      ...nodes.map((node) => ({ type: "node" as const, id: nextId(), node })),
    ]);
  }, []);

  const appendEcho = useCallback((text: string, promptText: string) => {
    setLines((prev) => [
      ...prev,
      { type: "echo" as const, id: nextId(), text, prompt: promptText },
    ]);
  }, []);

  useEffect(() => {
    outputRef.current?.scrollTo({ top: outputRef.current.scrollHeight });
  }, [lines]);

  const buildContext = useCallback((): CommandContext => {
    return {
      fs,
      launchApp,
      refresh,
      mutedRef,
      toggleTheme: () => {
        const rect = document.querySelector("[data-theme-switch]")?.getBoundingClientRect();
        toggleThemeOrigin(
          rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : undefined
        );
        return theme === "dark" ? "light" : "dark";
      },
      setSound: (on: boolean) => sound.setMuted(!on),
      playSketch,
      openPhotoPicker,
      leaveTerminal: onExit,
      enterJourney: () => scrollToSection("journey", { center: true }),
      resumeAvailable: resume.available,
      downloadResume: resume.download,
      history: history.current,
    };
  }, [
    toggleThemeOrigin,
    theme,
    sound,
    resume,
    playSketch,
    openPhotoPicker,
    onExit,
    fs,
    launchApp,
    refresh,
  ]);

  const runLine = useCallback(
    (raw: string) => {
      appendEcho(raw, `${formatPath(fs.cwd)}>`);
      const trimmed = raw.trim();
      if (!trimmed) return;
      history.current.push(trimmed);
      historyPointer.current = history.current.length;
      const outcome = runCommand(trimmed, buildContext());
      if (!outcome) return;
      if (outcome.notFound) {
        appendNodes([
          {
            kind: "text",
            tone: "err",
            text: `command not found: ${outcome.commandName}. try help`,
          },
        ]);
        return;
      }
      if (outcome.nodes === "clear") {
        setLines([]);
        return;
      }
      if (outcome.nodes) appendNodes(outcome.nodes);
    },
    [appendEcho, appendNodes, buildContext, fs]
  );

  const bootTerminal = useCallback(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bootLines: TerminalNode[] = [
      { kind: "text", text: "Microsoft Windows XP [Version 5.1.2600]" },
      { kind: "text", text: "(C) Copyright 1985-2001 Microsoft Corp. · Graphite edition" },
      { kind: "text", text: "" },
      { kind: "text", text: "[ ok ] pencil .............. sharpened" },
      { kind: "text", text: "[ ok ] archive ............ mounted (2 roles · 3 projects)" },
      { kind: "text", text: "[ ok ] sound card ......... scratchy" },
      { kind: "text", text: "" },
      {
        kind: "text",
        text: "welcome, visitor. type help to explore, or enter to follow the pencil.",
      },
    ];
    bootLines.forEach((node, i) => {
      setTimeout(
        () => {
          appendNodes([node]);
          if (i === bootLines.length - 1) {
            inputRef.current?.focus({ preventScroll: true });
            setTimeout(() => playSketch(), 400);
          }
        },
        reduced ? 0 : i * 300
      );
    });
  }, [appendNodes, playSketch]);

  useEffect(() => {
    if (active && !bootedRef.current) {
      bootedRef.current = true;
      bootTerminal();
    } else if (active) {
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      if (!coarse) inputRef.current?.focus({ preventScroll: true });
    }
  }, [active, bootTerminal]);

  const onSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      sound.ensure();
      sound.tap();
      const v = value;
      setValue("");
      runLine(v);
    },
    [value, runLine, sound]
  );

  const onKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLInputElement>) => {
      sound.key();
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (historyPointer.current > 0) {
          historyPointer.current -= 1;
          setValue(history.current[historyPointer.current] ?? "");
        }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (historyPointer.current < history.current.length - 1) {
          historyPointer.current += 1;
          setValue(history.current[historyPointer.current] ?? "");
        } else {
          historyPointer.current = history.current.length;
          setValue("");
        }
      } else if (e.key === "Tab") {
        e.preventDefault();
        const spaced = value.match(/^(.*\s)(\S*)$/);
        if (spaced) {
          const [, head, token] = spaced;
          const cut = Math.max(token!.lastIndexOf("\\"), token!.lastIndexOf("/")) + 1;
          const dirPart = token!.slice(0, cut);
          const namePart = token!.slice(cut).replace(/^"/, "").toLowerCase();
          const base = fs.resolve(dirPart || ".");
          const names = (base && fs.list(base)) || [];
          const matches = names.filter((n) => n.name.toLowerCase().startsWith(namePart));
          const finish = (n: (typeof names)[number]) => {
            const full = `${dirPart.replace(/^"/, "")}${n.name}${n.node.type === "dir" ? "\\" : ""}`;
            return /\s/.test(full) ? `"${full}` : full;
          };
          if (matches.length === 1) setValue(head + finish(matches[0]!));
          else if (matches.length > 1)
            appendNodes([
              { kind: "text", tone: "dim", text: matches.map((n) => n.name).join("  ") },
            ]);
          return;
        }
        const v = value.toLowerCase();
        if (!v) return;
        const matches = listCommandNames().filter((n) => n.startsWith(v));
        if (matches.length === 1) setValue(matches[0]!);
        else if (matches.length > 1)
          appendNodes([{ kind: "text", tone: "dim", text: matches.join("  ") }]);
      } else if (e.key === "l" && e.ctrlKey) {
        e.preventDefault();
        setLines([]);
      }
    },
    [value, appendNodes, sound, fs]
  );

  return (
    <section className={styles.term} aria-label="Terminal">
      <div className={styles.tout} ref={outputRef} aria-live="polite">
        {lines.map((line) =>
          line.type === "echo" ? (
            <div key={line.id} className={`${styles.ln} ${styles.cmd}`}>
              <span className={styles.ps}>{line.prompt}</span> {line.text}
            </div>
          ) : (
            <div key={line.id}>{renderNode(line.node, faceUrl)}</div>
          )
        )}
      </div>
      <div className={styles.chips}>
        {SUGGESTED_COMMANDS.map((c) => (
          <button
            key={c}
            type="button"
            className={`${styles.chip} ${c === "enter" ? styles.primary : ""}`}
            onClick={() => {
              sound.ensure();
              sound.tap();
              runLine(c);
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <form className={styles.tline} onSubmit={onSubmit}>
        <span className={styles.ps}>{prompt}</span>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label="Terminal input"
          placeholder="type a command…"
        />
      </form>
    </section>
  );
}
