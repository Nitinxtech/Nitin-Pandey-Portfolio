import type { FsPath, Vfs } from "./vfs";

export type TerminalTone = "dim" | "err" | "cmd" | "hl";

export type TerminalNode =
  | { kind: "text"; text: string; tone?: TerminalTone }
  | { kind: "section"; title: string }
  | { kind: "bullets"; items: string[] }
  | { kind: "tags"; items: string[] }
  | {
      kind: "block";
      title: string;
      badge?: string;
      subtitle?: string;
      meta?: string[];
      lines?: string[];
      bullets?: string[];
      tags?: string[];
    }
  | { kind: "help-table"; rows: [string, string][] }
  | { kind: "profile"; lines: string[]; showPhoto?: boolean }
  | { kind: "links"; items: { label: string; href: string }[] }
  | { kind: "file-list"; files: string[] };

export type CommandResult = TerminalNode[] | "clear" | void;

export type AppId = "paint" | "notepad" | "explorer";

export interface CommandContext {
  fs: Vfs;
  /** Opens a desktop app; `path` is the file or folder it should show. */
  launchApp: (app: AppId, path?: FsPath) => void;
  /** Re-reads the desktop, like pressing F5. */
  refresh: () => void;
  mutedRef: { current: boolean };
  toggleTheme: () => "dark" | "light";
  setSound: (on: boolean) => void;
  playSketch: () => void;
  openPhotoPicker: () => void;
  leaveTerminal: () => void;
  enterJourney: () => void;
  /** True once /resume.pdf has been confirmed to exist. */
  resumeAvailable: boolean;
  downloadResume: () => void;
  history: string[];
}

export type CommandFn = (args: string[], ctx: CommandContext) => CommandResult;
