"use client";

import { useState } from "react";
import { formatPath } from "@/lib/terminal/vfs";
import type { FsPath, Vfs } from "@/lib/terminal/vfs";
import styles from "./apps.module.css";

interface NotepadProps {
  fs: Vfs;
  path: FsPath;
}

export function Notepad({ fs, path }: NotepadProps) {
  const [text, setText] = useState(() => {
    const node = fs.get(path);
    return node?.type === "file" ? node.content : "";
  });
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");

  const save = () => {
    const res = fs.write(path, text);
    setDirty(!res.ok);
    setError(res.ok ? "" : res.error);
  };

  return (
    <div className={styles.notepad}>
      <div className={styles.npBar}>
        <button type="button" className={styles.barBtn} onClick={save} disabled={!dirty}>
          Save
        </button>
        <span className={styles.status}>
          {error || (dirty ? "Unsaved changes" : formatPath(path))}
        </span>
      </div>
      <textarea
        className={styles.npText}
        value={text}
        spellCheck={false}
        aria-label="Notepad text"
        onChange={(e) => {
          setText(e.target.value);
          setDirty(true);
        }}
        onBlur={() => dirty && save()}
        onKeyDown={(e) => {
          e.stopPropagation();
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
            e.preventDefault();
            save();
          }
        }}
      />
    </div>
  );
}
