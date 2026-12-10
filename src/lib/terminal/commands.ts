import { education, experiences, projects, site, skills } from "@/data/content";
import type { CommandContext, CommandFn, CommandResult, TerminalNode } from "./types";

const OS_NAME = "Graphite OS";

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
  ["dir · type <file>", "browse the files"],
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

  ls: () => [
    {
      kind: "file-list",
      files: [
        "about.txt",
        "experience.txt",
        "projects.txt",
        "skills.txt",
        "education.txt",
        "contact.txt",
      ],
    },
    { kind: "text", tone: "dim", text: "try: type about.txt" },
  ],

  ver: () => [{ kind: "text", text: "Microsoft Windows XP [Version 5.1.2600] · Graphite edition" }],

  hostname: () => [{ kind: "text", text: "NITIN-PC" }],

  time: () => [
    {
      kind: "text",
      text: `The current time is: ${new Date().toLocaleTimeString("en-GB", { hour12: false })}`,
    },
  ],

  cd: () => [{ kind: "text", tone: "dim", text: "C:\\Users\\visitor" }],

  cat: (args) => {
    const file = (args[0] ?? "").toLowerCase().replace(/\.txt$/, "");
    const map: Record<string, keyof typeof COMMANDS> = {
      about: "whoami",
      experience: "experience",
      projects: "projects",
      skills: "skills",
      education: "education",
      contact: "contact",
    };
    if (!file) return [{ kind: "text", tone: "err", text: "usage: cat <file>" }];
    const target = map[file];
    if (target) return COMMANDS[target]([], {} as CommandContext);
    return [{ kind: "text", tone: "err", text: `cat: ${args[0]}: no such file` }];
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

  echo: (args) => [{ kind: "text", text: args.join(" ") }],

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

  rm: () => [
    {
      kind: "text",
      tone: "err",
      text: "rm: permission denied. the archive is read-only (nice try).",
    },
  ],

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
  dir: "ls",
  type: "cat",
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

export function parseCommandLine(raw: string): { name: string; args: string[] } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parts = trimmed.split(/\s+/);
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
