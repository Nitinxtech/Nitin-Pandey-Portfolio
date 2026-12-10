import { education, experiences, projects, site, skills } from "@/data/content";

export type FsNode =
  | { type: "dir"; children: Record<string, FsNode> }
  | { type: "file"; content: string; view?: string };

/** Segments below the C: drive root. `[]` is `C:\`. */
export type FsPath = string[];

export type FsResult = { ok: true } | { ok: false; error: string };

const OK: FsResult = { ok: true };
const fail = (error: string): FsResult => ({ ok: false, error });

export const ERR = {
  notFound: "The system cannot find the path specified.",
  fileNotFound: "The system cannot find the file specified.",
  denied: "Access is denied.",
  inUse: "The process cannot access the file because it is being used by another process.",
  badName: "The filename, directory name, or volume label syntax is incorrect.",
  notEmpty: "The directory is not empty.",
  badDir: "The directory name is invalid.",
} as const;

const HOME: FsPath = ["Users", "visitor"];
const BAD_NAME = /[<>:"/\\|?*]/;

export function formatPath(path: FsPath): string {
  return path.length ? `C:\\${path.join("\\")}` : "C:\\";
}

export function isImageFile(name: string): boolean {
  return /\.(png|bmp|jpe?g|gif)$/i.test(name);
}

const dir = (children: Record<string, FsNode> = {}): FsNode => ({ type: "dir", children });
const file = (content: string, view?: string): FsNode => ({ type: "file", content, view });

function lookup(node: FsNode, name: string): string | undefined {
  if (node.type !== "dir") return undefined;
  const lower = name.toLowerCase();
  return Object.keys(node.children).find((k) => k.toLowerCase() === lower);
}

function clone(node: FsNode): FsNode {
  return JSON.parse(JSON.stringify(node)) as FsNode;
}

function isInside(path: FsPath, ancestor: FsPath): boolean {
  return (
    path.length >= ancestor.length &&
    ancestor.every((seg, i) => seg.toLowerCase() === path[i]!.toLowerCase())
  );
}

export class Vfs {
  readonly root: FsNode = dir();
  cwd: FsPath = [...HOME];
  private version = 0;
  private listeners = new Set<() => void>();

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getVersion = () => this.version;

  /** Lets subscribers re-render without a data change (the desktop F5 refresh). */
  touch() {
    this.bump();
  }

  private bump() {
    this.version += 1;
    this.listeners.forEach((l) => l());
  }

  /** Resolves a user-typed path (relative, absolute, `..`, `~`) to segments, or null for another drive. */
  resolve(input: string, base: FsPath = this.cwd): FsPath | null {
    let text = input.trim().replace(/^"(.*)"$/, "$1");
    let out: FsPath = [...base];
    const drive = text.match(/^([a-z]):/i);
    if (drive) {
      if (drive[1]!.toLowerCase() !== "c") return null;
      text = text.slice(2);
      out = [];
      if (!/^[\\/]/.test(text)) out = [...base];
    }
    if (/^[\\/]/.test(text)) out = [];
    if (text === "~" || text.startsWith("~\\") || text.startsWith("~/")) {
      out = [...HOME];
      text = text.slice(1);
    }
    for (const seg of text.split(/[\\/]+/)) {
      if (!seg || seg === ".") continue;
      if (seg === "..") out.pop();
      else out.push(seg);
    }
    return this.canonical(out);
  }

  /** Re-cases existing segments so `cd documents` shows `Documents` in the prompt. */
  private canonical(path: FsPath): FsPath {
    const out: FsPath = [];
    let node: FsNode | undefined = this.root;
    for (const seg of path) {
      const key: string | undefined = node ? lookup(node, seg) : undefined;
      if (key && node && node.type === "dir") {
        out.push(key);
        node = node.children[key];
      } else {
        out.push(seg);
        node = undefined;
      }
    }
    return out;
  }

  get(path: FsPath): FsNode | null {
    let node: FsNode = this.root;
    for (const seg of path) {
      const key = lookup(node, seg);
      if (!key || node.type !== "dir") return null;
      node = node.children[key]!;
    }
    return node;
  }

  exists(path: FsPath) {
    return this.get(path) !== null;
  }

  list(path: FsPath): { name: string; node: FsNode }[] | null {
    const node = this.get(path);
    if (!node || node.type !== "dir") return null;
    return Object.entries(node.children)
      .map(([name, child]) => ({ name, node: child }))
      .sort(
        (a, b) =>
          Number(b.node.type === "dir") - Number(a.node.type === "dir") ||
          a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
      );
  }

  cd(path: FsPath): FsResult {
    const node = this.get(path);
    if (!node) return fail(ERR.notFound);
    if (node.type !== "dir") return fail(ERR.badDir);
    this.cwd = path;
    this.bump();
    return OK;
  }

  /** Next free name in `parent`: `New Folder`, `New Folder (2)`, … */
  uniqueName(parent: FsPath, base: string, ext = ""): string {
    const node = this.get(parent);
    let name = `${base}${ext}`;
    for (let n = 2; node && lookup(node, name); n++) name = `${base} (${n})${ext}`;
    return name;
  }

  mkdir(path: FsPath): FsResult {
    if (!path.length) return fail(ERR.denied);
    if (path.some((s) => BAD_NAME.test(s))) return fail(ERR.badName);
    if (this.exists(path))
      return fail(`A subdirectory or file ${path[path.length - 1]} already exists.`);
    let node = this.root;
    for (const seg of path) {
      const key = lookup(node, seg);
      if (key) {
        const next = (node as { children: Record<string, FsNode> }).children[key]!;
        if (next.type !== "dir") return fail(ERR.notFound);
        node = next;
      } else {
        const created = dir();
        (node as { children: Record<string, FsNode> }).children[seg] = created;
        node = created;
      }
    }
    this.bump();
    return OK;
  }

  private parent(path: FsPath): { parent: FsNode & { type: "dir" }; name: string } | null {
    if (!path.length) return null;
    const parent = this.get(path.slice(0, -1));
    if (!parent || parent.type !== "dir") return null;
    return { parent, name: path[path.length - 1]! };
  }

  write(path: FsPath, content: string, append = false): FsResult {
    const at = this.parent(path);
    if (!at) return fail(ERR.notFound);
    if (BAD_NAME.test(at.name)) return fail(ERR.badName);
    const key = lookup(at.parent, at.name);
    const existing = key ? at.parent.children[key] : undefined;
    if (existing?.type === "dir") return fail(ERR.denied);
    const prev = existing?.type === "file" && append ? existing.content : "";
    at.parent.children[key ?? at.name] = file(prev + content);
    this.bump();
    return OK;
  }

  /** Creates an empty file if missing, like `touch`. */
  create(path: FsPath): FsResult {
    const node = this.get(path);
    if (node?.type === "dir") return fail(ERR.denied);
    if (node) return OK;
    return this.write(path, "");
  }

  /** Removes a file or folder (folders only when `recursive` or already empty). */
  remove(path: FsPath, recursive = true): FsResult {
    const at = this.parent(path);
    const node = this.get(path);
    if (!at || !node) return fail(ERR.fileNotFound);
    if (isInside(this.cwd, path)) return fail(ERR.inUse);
    if (node.type === "dir" && !recursive && Object.keys(node.children).length) {
      return fail(ERR.notEmpty);
    }
    delete at.parent.children[lookup(at.parent, at.name)!];
    this.bump();
    return OK;
  }

  rename(path: FsPath, newName: string): FsResult {
    const at = this.parent(path);
    if (!at || !this.exists(path)) return fail(ERR.fileNotFound);
    const name = newName.trim();
    if (!name || BAD_NAME.test(name)) return fail(ERR.badName);
    const oldKey = lookup(at.parent, at.name)!;
    if (oldKey === name) return OK;
    const clash = lookup(at.parent, name);
    if (clash && clash.toLowerCase() !== oldKey.toLowerCase()) {
      return fail("A duplicate file name exists, or the file cannot be found.");
    }
    if (isInside(this.cwd, path)) return fail(ERR.inUse);
    const node = at.parent.children[oldKey]!;
    delete at.parent.children[oldKey];
    at.parent.children[name] = node;
    this.bump();
    return OK;
  }

  private transfer(from: FsPath, to: FsPath, move: boolean): FsResult {
    const node = this.get(from);
    if (!node) return fail(ERR.fileNotFound);
    const target = this.get(to);
    const dest = target?.type === "dir" ? [...to, from[from.length - 1]!] : to;
    const at = this.parent(dest);
    if (!at) return fail(ERR.notFound);
    if (node.type === "dir" && isInside(dest, from)) return fail(ERR.denied);
    if (move && isInside(this.cwd, from)) return fail(ERR.inUse);
    if (lookup(at.parent, at.name)) {
      return fail(
        move
          ? "Cannot move: a file with that name already exists."
          : "A file with that name already exists."
      );
    }
    at.parent.children[at.name] = clone(node);
    if (move) {
      const src = this.parent(from)!;
      delete src.parent.children[lookup(src.parent, src.name)!];
    }
    this.bump();
    return OK;
  }

  copy(from: FsPath, to: FsPath) {
    return this.transfer(from, to, false);
  }

  move(from: FsPath, to: FsPath) {
    return this.transfer(from, to, true);
  }
}

function lines(...rows: (string | undefined)[]): string {
  return rows.filter((r): r is string => r !== undefined).join("\n");
}

function portfolioFiles(): Record<string, FsNode> {
  return {
    "about.txt": file(lines(site.name, `${site.role} · ${site.city}`, "", site.summary), "whoami"),
    "experience.txt": file(
      experiences
        .map((j) =>
          lines(
            `${j.title} — ${j.company}`,
            `${j.period} · ${j.place}`,
            ...j.points.map((p) => `  - ${p}`)
          )
        )
        .join("\n\n"),
      "experience"
    ),
    "projects.txt": file(
      projects.map((p, i) => lines(`${i + 1}. ${p.title}`, p.long)).join("\n\n"),
      "projects"
    ),
    "skills.txt": file(
      skills ? skills.groups.map(([h, items]) => `${h}: ${items.join(", ")}`).join("\n") : "",
      "skills"
    ),
    "education.txt": file(
      education
        ? education.entries
            .map(([when, head, detail]) => lines(`${when} — ${head}`, detail))
            .join("\n\n")
        : "",
      "education"
    ),
    "contact.txt": file(
      lines(
        `email   ${site.email}`,
        `phone   ${site.phone}`,
        ...site.links.map((l) => `${l.label}   ${l.href}`)
      ),
      "contact"
    ),
  };
}

export function createVfs(): Vfs {
  const fs = new Vfs();
  const root = fs.root as { children: Record<string, FsNode> };
  root.children = {
    Users: dir({
      visitor: dir({
        Desktop: dir({
          "Welcome.txt": file(
            lines(
              "Welcome to Nitin's PC!",
              "",
              "- Right-click the desktop to create folders and files.",
              "- Open Command Prompt and type help for every command.",
              "- Try: mkdir Projects, notepad notes.txt, paint"
            )
          ),
        }),
        Documents: dir({ ...portfolioFiles(), "Nitin.png": file("/me.png") }),
        Downloads: dir(),
        Pictures: dir({ "Nitin.png": file("/me.png") }),
      }),
    }),
    Windows: dir({ System32: dir() }),
    "Program Files": dir(),
  };
  return fs;
}
