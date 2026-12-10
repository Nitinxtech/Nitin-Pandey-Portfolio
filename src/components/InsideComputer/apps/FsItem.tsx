"use client";

import { useEffect, useRef } from "react";
import type { MouseEvent as ReactMouseEvent, ReactNode } from "react";

export interface FsItemClasses {
  root: string;
  sel: string;
  art: string;
  lbl: string;
  edit: string;
}

interface FsItemProps {
  name: string;
  art: ReactNode;
  classes: FsItemClasses;
  selected: boolean;
  renaming: boolean;
  onSelect: () => void;
  onOpen: () => void;
  onContext: (e: ReactMouseEvent) => void;
  onRename: (next: string | null) => void;
  onDelete: () => void;
  onStartRename: () => void;
  title?: string;
}

/** A desktop or Explorer icon for a real file-system entry, with inline rename. */
export function FsItem({
  name,
  art,
  classes,
  selected,
  renaming,
  onSelect,
  onOpen,
  onContext,
  onRename,
  onDelete,
  onStartRename,
  title,
}: FsItemProps) {
  const input = useRef<HTMLInputElement>(null);
  const done = useRef(false);

  useEffect(() => {
    if (!renaming) return;
    done.current = false;
    const el = input.current;
    el?.focus();
    const dot = name.lastIndexOf(".");
    el?.setSelectionRange(0, dot > 0 ? dot : name.length);
  }, [renaming, name]);

  const finish = (value: string | null) => {
    if (done.current) return;
    done.current = true;
    onRename(value);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      title={title}
      className={`${classes.root} ${selected ? classes.sel : ""}`}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
        if (window.matchMedia("(pointer: coarse)").matches) onOpen();
      }}
      onPointerDown={(e) => {
        if (e.button === 2) onSelect();
        e.stopPropagation();
      }}
      onDoubleClick={onOpen}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onSelect();
        onContext(e);
      }}
      onKeyDown={(e) => {
        if (renaming) return;
        if (e.key === "Enter") onOpen();
        else if (e.key === "Delete") onDelete();
        else if (e.key === "F2") onStartRename();
      }}
    >
      <span className={classes.art}>{art}</span>
      {renaming ? (
        <input
          ref={input}
          className={classes.edit}
          defaultValue={name}
          aria-label={`Rename ${name}`}
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter") finish(e.currentTarget.value);
            else if (e.key === "Escape") finish(null);
          }}
          onBlur={(e) => finish(e.currentTarget.value)}
        />
      ) : (
        <span className={classes.lbl}>{name}</span>
      )}
    </div>
  );
}
