import { education, experiences, projects, site, skills } from "@/data/content";
import type { CommandContext, CommandFn, CommandResult, TerminalNode } from "./types";
import { ERR, formatPath, isImageFile } from "./vfs";
import type { FsPath } from "./vfs";

const OS_NAME = "Graphite OS";

const isFlag = (arg: string) => /^\/[a-z]$/i.test(arg) || /^-[a-z]+$/i.test(arg);

const errLine = (text: string): TerminalNode => ({ kind: "text", tone: "err", text });

function transferCommand(args: string[], ctx: CommandContext, move: boolean): TerminalNode[] {
  const [from, to] = args.filter((a) => !isFlag(a));
  if (!from || !to) return [errLine("The syntax of the command is incorrect.")];
  const src = ctx.fs.resolve(from);
  const dest = ctx.fs.resolve(to);
  if (!src || !dest) return [errLine(ERR.notFound)];
  const res = move ? ctx.fs.move(src, dest) : ctx.fs.copy(src, dest);
  return res.ok
    ? [{ kind: "text", text: `        1 file(s) ${move ? "moved" : "copied"}.` }]
    : [errLine(res.error)];
}

export const HELP_ROWS: [string, string][] = [
  ["whoami", "who is behind the archive"],
  ["experience", "roles and what I did there"],
  ["projects", "things I built"],
  ["skills", "the toolkit"],
  ["education", "how it started"],
  ["contact", "write to me"],
  ["resume", "download my resume"],
  ["sketch", "watch the portrait being drawn"],
  ["neofetch", "system card"],
  ["dir · cd · pwd · tree", "look around the file system"],
  ["mkdir · rmdir · del · ren", "create, remove and rename folders and files"],
  ["copy · move · type <file>", "copy, move and read files"],
  ["echo hi > a.txt", "write text into a file (>> appends)"],
  ["notepad · paint · explorer", "open an app (give it a file to open it)"],
  ["refresh", "refresh the desktop"],
  ["ver · hostname · time", "system info"],
  ["theme", "switch light / dark"],
  ["sound", "scratch sound on/off"],
  ["cls", "clear the screen"],
  ["enter", "leave the terminal and follow the pencil"],
  ["exit", "back to the desk"],
];

function profileLines(): string[] {
  return [
    site.name,
    `${site.role} · ${site.city}`,
    site.summary,
    "B.Tech CSE (CGPA 8.29) · AZ-900 · AWS Cloud Foundations · 500+ DSA problems.",
    "Hackathons: 1st Runner-Up (2025), 4th Position (2026), both at CG Infinity.",
  ];
}

const COMMANDS: Record<string, CommandFn> = {
  help: () => [
    { kind: "section", title: "commands" },
    { kind: "help-table", rows: HELP_ROWS },
  ],

  whoami: () => [
    { kind: "section", title: "whoami" },
    { kind: "profile", lines: profileLines(), showPhoto: true },
  ],

  experience: () => {
    const nodes: TerminalNode[] = [{ kind: "section", title: "experience" }];
    for (const job of experiences) {
      nodes.push({
        kind: "block",
        title: job.title,
        subtitle: job.company,
        meta: [job.period, job.place],
        bullets: job.points,
        tags: job.tech,
      });
    }
    return nodes;
  },

  projects: () => {
    const nodes: TerminalNode[] = [{ kind: "section", title: "projects" }];
    projects.forEach((p, i) => {
      nodes.push({
        kind: "block",
        title: `${i + 1}. ${p.title}`,
        subtitle: p.tag.replace("Project · ", ""),
        lines: [p.long],
        tags: p.tech,
      });
    });
    return nodes;
  },

  skills: () => {
    const nodes: TerminalNode[] = [{ kind: "section", title: "skills" }];
    if (skills) {
      for (const [heading, items] of skills.groups) {
        nodes.push({ kind: "block", title: heading, tags: items });
      }
    }
    return nodes;
  },

  education: () => {
    const nodes: TerminalNode[] = [{ kind: "section", title: "education" }];
    if (education) {
      for (const [when, headline, detail] of education.entries) {
        nodes.push({ kind: "block", title: headline, subtitle: when, lines: [detail] });
      }
    }
    return nodes;
  },

  contact: () => [
    { kind: "section", title: "contact" },
    { kind: "text", text: `email   ${site.email}` },
    { kind: "text", text: `phone   ${site.phone}` },
    { kind: "links", items: site.links },
    {
      kind: "text",
      tone: "dim",
      text: "type resume to download my resume, mail to open your mail app, or enter and write a proper letter at the end of the journey.",
    },
  ],

  resume: (_args, ctx) => {
    if (!ctx.resumeAvailable) {
      return [
        {
          kind: "text",
          tone: "err",
          text: "resume.pdf is not available yet. email me and I will send it.",
        },
      ];
    }
    ctx.downloadResume();
    return [{ kind: "text", tone: "dim", text: "downloading resume.pdf…" }];
  },

  mail: () => {
    window.location.href = `mailto:${site.email}`;
    return [{ kind: "text", tone: "dim", text: "opening your mail app…" }];
  },

  sketch: (_args, ctx) => {
    ctx.playSketch();
    return [{ kind: "text", tone: "dim", text: "sketching on the right. watch the pencil →" }];
  },

  photo: (_args, ctx) => {
    ctx.openPhotoPicker();
    return [{ kind: "text", tone: "dim", text: "pick a photo and I will sketch it." }];
  },

  neofetch: () => [
    { kind: "section", title: "neofetch" },
    {
      kind: "profile",
      showPhoto: true,
      lines: [
        "NITIN-PC\\visitor",
        "─────────────",
        `os        Windows XP · ${OS_NAME} edition`,
        `role      ${site.role}`,
        "host      CG Infinity",
        "shell     pencil 2B",
        "stack     React · React Native · Node · .NET",
        "uptime    since Oct 2025",
        "status    open to opportunities",
      ],
    },
  ],

  ls: (args, ctx) => {
    const target = args.filter((a) => !isFlag(a)).join(" ");
    const path = target ? ctx.fs.resolve(target) : ctx.fs.cwd;
    const entries = path && ctx.fs.list(path);
    if (!entries) return [errLine(ERR.notFound)];
    if (!entries.length) return [{ kind: "text", tone: "dim", text: "(empty)" }];
    return [
      {
        kind: "file-list",
        files: entries.map((e) => (e.node.type === "dir" ? `${e.name}\\` : e.name)),
      },
    ];
  },

  dir: (args, ctx) => {
    const target = args.filter((a) => !isFlag(a)).join(" ");
    const path = target ? ctx.fs.resolve(target) : ctx.fs.cwd;
    const entries = path && ctx.fs.list(path);
    if (!path || !entries) return [errLine(ERR.fileNotFound)];
    const files = entries.filter((e) => e.node.type === "file");
    const bytes = files.reduce(
      (n, e) => n + (e.node.type === "file" ? e.node.content.length : 0),
      0
    );
    const rows = entries.map((e) =>
      e.node.type === "dir"
        ? `${"<DIR>".padStart(14)}  ${e.name}`
        : `${e.node.content.length.toLocaleString("en-US").padStart(14)}  ${e.name}`
    );
    return [
      { kind: "text", text: " Volume in drive C is NITIN-PC" },
      { kind: "text", text: ` Directory of ${formatPath(path)}` },
      { kind: "text", text: "" },
      ...rows.map((text) => ({ kind: "text" as const, text })),
      {
        kind: "text",
        text: `${String(files.length).padStart(15)} File(s) ${bytes.toLocaleString("en-US").padStart(10)} bytes`,
      },
      { kind: "text", text: `${String(entries.length - files.length).padStart(15)} Dir(s)` },
    ];
  },

  pwd: (_args, ctx) => [{ kind: "text", text: formatPath(ctx.fs.cwd) }],

  cd: (args, ctx) => {
    const target = args.filter((a) => !/^\/d$/i.test(a)).join(" ");
    if (!target) return [{ kind: "text", text: formatPath(ctx.fs.cwd) }];
    const path = ctx.fs.resolve(target);
    const res = path ? ctx.fs.cd(path) : { ok: false as const, error: ERR.notFound };
    return res.ok ? [] : [errLine(res.error)];
  },

  mkdir: (args, ctx) => {
    if (!args.length) return [errLine("The syntax of the command is incorrect.")];
    const out: TerminalNode[] = [];
    for (const arg of args) {
      const path = ctx.fs.resolve(arg);
      const res = path ? ctx.fs.mkdir(path) : { ok: false as const, error: ERR.notFound };
      if (!res.ok) out.push(errLine(res.error));
    }
    return out;
  },

  rmdir: (args, ctx) => {
    const recursive = args.some((a) => /^\/s$/i.test(a) || /^-r/i.test(a));
    const targets = args.filter((a) => !isFlag(a));
    if (!targets.length) return [errLine("The syntax of the command is incorrect.")];
    const out: TerminalNode[] = [];
    for (const arg of targets) {
      const path = ctx.fs.resolve(arg);
      const node = path && ctx.fs.get(path);
      if (!path || !node) out.push(errLine(ERR.notFound));
      else if (node.type !== "dir") out.push(errLine(ERR.badDir));
      else if (!path.length) out.push(errLine(ERR.denied));
      else {
        const res = ctx.fs.remove(path, recursive);
        if (!res.ok) out.push(errLine(res.error));
      }
    }
    return out;
  },

  del: (args, ctx) => {
    const recursive = args.some((a) => /^-[a-z]*r/i.test(a) || /^\/s$/i.test(a));
    const targets = args.filter((a) => !isFlag(a));
    if (!targets.length) return [errLine("The syntax of the command is incorrect.")];
    const out: TerminalNode[] = [];
    for (const arg of targets) {
      const path = ctx.fs.resolve(arg);
      const node = path && ctx.fs.get(path);
      if (!path || !node) out.push(errLine(ERR.fileNotFound));
      else if (!path.length) out.push(errLine(ERR.denied));
      else if (node.type === "dir" && !recursive) {
        out.push(errLine(`${arg}: is a folder. use rmdir /s ${arg} to remove it.`));
      } else {
        const res = ctx.fs.remove(path, true);
        if (!res.ok) out.push(errLine(res.error));
      }
    }
    return out;
  },

  touch: (args, ctx) => {
    if (!args.length) return [errLine("The syntax of the command is incorrect.")];
    const out: TerminalNode[] = [];
    for (const arg of args) {
      const path = ctx.fs.resolve(arg);
      const res = path ? ctx.fs.create(path) : { ok: false as const, error: ERR.notFound };
      if (!res.ok) out.push(errLine(res.error));
    }
    return out;
  },

  copy: (args, ctx) => transferCommand(args, ctx, false),

  move: (args, ctx) => transferCommand(args, ctx, true),

  ren: (args, ctx) => {
    if (args.length !== 2) return [errLine("The syntax of the command is incorrect.")];
    const path = ctx.fs.resolve(args[0]!);
    if (!path) return [errLine(ERR.fileNotFound)];
    const res = ctx.fs.rename(path, args[1]!);
    return res.ok ? [] : [errLine(res.error)];
  },

  tree: (args, ctx) => {
    const target = args.filter((a) => !isFlag(a)).join(" ");
    const path = target ? ctx.fs.resolve(target) : ctx.fs.cwd;
    if (!path || !ctx.fs.list(path)) return [errLine(ERR.notFound)];
    const out: TerminalNode[] = [{ kind: "text", text: formatPath(path) }];
    const walk = (at: FsPath, prefix: string, depth: number) => {
      const entries = ctx.fs.list(at) ?? [];
      entries.forEach((e, i) => {
        const last = i === entries.length - 1;
        out.push({ kind: "text", text: `${prefix}${last ? "└── " : "├── "}${e.name}` });
        if (e.node.type === "dir" && depth < 4) {
          walk([...at, e.name], prefix + (last ? "    " : "│   "), depth + 1);
        }
      });
    };
    walk(path, "", 1);
    return out;
  },

  notepad: (args, ctx) => {
    const target = args.join(" ");
    if (!target) {
      ctx.launchApp("notepad");
      return [];
    }
    const path = ctx.fs.resolve(target);
    if (!path) return [errLine(ERR.notFound)];
    const made = ctx.fs.create(path);
    if (!made.ok) return [errLine(made.error)];
    ctx.launchApp("notepad", path);
    return [];
  },

  paint: (args, ctx) => {
    const target = args.join(" ");
    const path = target ? ctx.fs.resolve(target) : null;
    if (target && (!path || !ctx.fs.exists(path))) return [errLine(ERR.fileNotFound)];
    ctx.launchApp("paint", path ?? undefined);
    return [];
  },

  explorer: (args, ctx) => {
    const target = args.join(" ");
    const path = target ? ctx.fs.resolve(target) : ctx.fs.cwd;
    if (!path || ctx.fs.get(path)?.type !== "dir") return [errLine(ERR.notFound)];
    ctx.launchApp("explorer", path);
    return [];
  },

  start: (args, ctx) => {
    const first = (args[0] ?? "").toLowerCase();
    if (first === "paint" || first === "mspaint") return COMMANDS.paint(args.slice(1), ctx);
    if (first === "notepad") return COMMANDS.notepad(args.slice(1), ctx);
    if (first === "explorer") return COMMANDS.explorer(args.slice(1), ctx);
    if (!args.length) return [errLine("usage: start <paint | notepad | explorer | path>")];
    const path = ctx.fs.resolve(args.join(" "));
    const node = path && ctx.fs.get(path);
    if (!path || !node) return [errLine(ERR.fileNotFound)];
    if (node.type === "dir") ctx.launchApp("explorer", path);
    else ctx.launchApp(isImageFile(path[path.length - 1]!) ? "paint" : "notepad", path);
    return [];
  },

  refresh: (_args, ctx) => {
    ctx.refresh();
    return [{ kind: "text", tone: "dim", text: "desktop refreshed." }];
  },

  ver: () => [{ kind: "text", text: "Microsoft Windows XP [Version 5.1.2600] · Graphite edition" }],

  hostname: () => [{ kind: "text", text: "NITIN-PC" }],

  time: () => [
    {
      kind: "text",
      text: `The current time is: ${new Date().toLocaleTimeString("en-GB", { hour12: false })}`,
    },
  ],

  cat: (args, ctx) => {
    const target = args.join(" ");
    if (!target) return [errLine("The syntax of the command is incorrect.")];
    const path = ctx.fs.resolve(target);
    const node = path && ctx.fs.get(path);
    if (!path || !node) return [errLine(ERR.fileNotFound)];
    if (node.type === "dir") return [errLine(ERR.denied)];
    if (node.view && COMMANDS[node.view]) return COMMANDS[node.view]([], ctx);
    if (isImageFile(path[path.length - 1]!)) {
      return [{ kind: "text", tone: "dim", text: `image file. open it with: paint ${target}` }];
    }
    return node.content.split("\n").map((text) => ({ kind: "text" as const, text }));
  },

  theme: (_args, ctx) => {
    const next = ctx.toggleTheme();
    return [{ kind: "text", tone: "dim", text: `theme: ${next}` }];
  },

  sound: (args, ctx) => {
    const value = (args[0] ?? "").toLowerCase();
    const on = value === "on" ? true : value === "off" ? false : ctx.mutedRef.current;
    ctx.setSound(on);
    return [{ kind: "text", tone: "dim", text: `sound: ${on ? "on" : "off"}` }];
  },

  clear: () => "clear",

  history: (_args, ctx) =>
    ctx.history.length
      ? ctx.history.map((h, i) => ({ kind: "text" as const, text: `${i + 1}  ${h}` }))
      : [{ kind: "text", tone: "dim", text: "no history yet" }],

  date: () => [{ kind: "text", tone: "dim", text: new Date().toString() }],

  echo: (args, ctx) => {
    const m = args.join(" ").match(/^(.*?)\s*(>>?)\s*(.+)$/);
    if (!m) return [{ kind: "text", text: args.join(" ") }];
    const path = ctx.fs.resolve(m[3]!);
    const res = path ? ctx.fs.write(path, `${m[1]}\n`, m[2] === ">>") : null;
    return res && !res.ok ? [errLine(res.error)] : [];
  },

  enter: (_args, ctx) => {
    setTimeout(() => {
      ctx.leaveTerminal();
      setTimeout(ctx.enterJourney, 1300);
    }, 500);
    return [{ kind: "text", tone: "dim", text: "following the pencil…" }];
  },

  exit: (_args, ctx) => {
    setTimeout(ctx.leaveTerminal, 400);
    return [{ kind: "text", tone: "dim", text: "logging off…" }];
  },

  sudo: (args) => {
    if (args.join(" ").toLowerCase() === "hire nitin") {
      return [
        { kind: "text", text: "[sudo] password for visitor: ********" },
        {
          kind: "text",
          tone: "hl",
          text: `permission granted. sending an offer letter to ${site.email}`,
        },
      ];
    }
    return [
      {
        kind: "text",
        tone: "err",
        text: "sudo: you are not in the sudoers file. this incident will be reported.",
      },
    ];
  },
};

export const COMMAND_ALIASES: Record<string, string> = {
  about: "whoami",
  exp: "experience",
  work: "experience",
  project: "projects",
  skill: "skills",
  edu: "education",
  journey: "enter",
  quit: "exit",
  logout: "exit",
  cls: "clear",
  type: "cat",
  md: "mkdir",
  rd: "rmdir",
  rm: "del",
  erase: "del",
  cp: "copy",
  mv: "move",
  rename: "ren",
  chdir: "cd",
  mspaint: "paint",
  edit: "notepad",
  open: "start",
  f5: "refresh",
  systeminfo: "neofetch",
  shutdown: "exit",
  neo: "neofetch",
  "?": "help",
  portrait: "sketch",
};

export const SUGGESTED_COMMANDS = [
  "help",
  "whoami",
  "experience",
  "projects",
  "skills",
  "education",
  "contact",
  "sketch",
  "theme",
  "enter",
];

/** Splits a command line into words, keeping "quoted names" together. */
function tokenize(raw: string): string[] {
  return [...raw.matchAll(/"([^"]*)"|(\S+)/g)].map((m) => m[1] ?? m[2]!);
}

export function parseCommandLine(raw: string): { name: string; args: string[] } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // `cd..` and `cd\` work without a space, as in cmd.exe.
  const glued = trimmed.match(/^(cd|chdir)(\.\.?|[\\/].*)$/i);
  if (glued) return { name: "cd", args: [glued[2]!] };
  const parts = tokenize(trimmed);
  const name = COMMAND_ALIASES[parts[0]!.toLowerCase()] ?? parts[0]!.toLowerCase();
  return { name, args: parts.slice(1) };
}

export interface RunCommandOutcome {
  nodes: CommandResult;
  notFound: boolean;
  commandName: string;
}

/** Runs a single command line against the registry. Pure except for the few commands that call into `ctx`. */
export function runCommand(raw: string, ctx: CommandContext): RunCommandOutcome | null {
  const parsed = parseCommandLine(raw);
  if (!parsed) return null;
  const handler = COMMANDS[parsed.name];
  if (!handler) {
    return { nodes: undefined, notFound: true, commandName: parsed.name };
  }
  return { nodes: handler(parsed.args, ctx), notFound: false, commandName: parsed.name };
}

export function listCommandNames(): string[] {
  return [...Object.keys(COMMANDS), ...Object.keys(COMMAND_ALIASES)];
}
