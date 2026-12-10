"use client";

import { useSyncExternalStore } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { formatPath } from "@/lib/terminal/vfs";
import type { FsPath, Vfs } from "@/lib/terminal/vfs";
import { FsItem } from "./FsItem";
import { iconFor } from "./icons";
import styles from "./apps.module.css";

const PLACES: { label: string; path: FsPath }[] = [
  { label: "Desktop", path: ["Users", "visitor", "Desktop"] },
  { label: "Documents", path: ["Users", "visitor", "Documents"] },
  { label: "Downloads", path: ["Users", "visitor", "Downloads"] },
  { label: "Pictures", path: ["Users", "visitor", "Pictures"] },
  { label: "Local Disk (C:)", path: [] },
];

interface ExplorerProps {
  fs: Vfs;
  path: FsPath;
  selected: string | null;
  renaming: string | null;
  onNavigate: (path: FsPath) => void;
  onOpen: (path: FsPath) => void;
  onSelect: (key: string | null) => void;
  onBackground: (e: ReactMouseEvent) => void;
  onItemContext: (e: ReactMouseEvent, path: FsPath) => void;
  onRename: (path: FsPath, next: string | null) => void;
  onDelete: (path: FsPath) => void;
  onStartRename: (path: FsPath) => void;
  onRefresh: () => void;
}

const classes = {
  root: styles.exItem!,
  sel: styles.exSel!,
  art: styles.exArt!,
  lbl: styles.exLbl!,
  edit: styles.exEdit!,
};

export function Explorer({
  fs,
  path,
  selected,
  renaming,
  onNavigate,
  onOpen,
  onSelect,
  onBackground,
  onItemContext,
  onRename,
  onDelete,
  onStartRename,
  onRefresh,
}: ExplorerProps) {
  useSyncExternalStore(fs.subscribe, fs.getVersion, fs.getVersion);
  const entries = fs.list(path);

  return (
    <div className={styles.explorer}>
      <div className={styles.exBar}>
        <button
          type="button"
          className={styles.barBtn}
          disabled={!path.length}
          onClick={() => onNavigate(path.slice(0, -1))}
        >
          ↑ Up
        </button>
        <button type="button" className={styles.barBtn} onClick={onRefresh}>
          ⟳ Refresh
        </button>
        <div className={styles.address} aria-label="Address">
          {formatPath(path)}
        </div>
      </div>
      <div className={styles.exBody}>
        <nav className={styles.places} aria-label="Places">
          {PLACES.map((p) => (
            <button key={p.label} type="button" onClick={() => onNavigate(p.path)}>
              {p.label}
            </button>
          ))}
        </nav>
        <div
          className={styles.exList}
          onContextMenu={(e) => {
            e.preventDefault();
            onBackground(e);
          }}
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) onSelect(null);
          }}
        >
          {!entries && <p className={styles.empty}>This folder no longer exists.</p>}
          {entries && !entries.length && <p className={styles.empty}>This folder is empty.</p>}
          {entries?.map(({ name, node }) => {
            const child = [...path, name];
            const key = formatPath(child);
            return (
              <FsItem
                key={name}
                name={name}
                art={iconFor(name, node)}
                classes={classes}
                selected={selected === key}
                renaming={renaming === key}
                onSelect={() => onSelect(key)}
                onOpen={() => onOpen(child)}
                onContext={(e) => onItemContext(e, child)}
                onRename={(next) => onRename(child, next)}
                onDelete={() => onDelete(child)}
                onStartRename={() => onStartRename(child)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
