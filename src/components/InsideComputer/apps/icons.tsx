import type { FsNode } from "@/lib/terminal/vfs";
import { isImageFile } from "@/lib/terminal/vfs";

export function FolderIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M4 12a3 3 0 0 1 3-3h13l4 5h17a3 3 0 0 1 3 3v21a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z"
        fill="#e8b93c"
      />
      <path
        d="M4 20a3 3 0 0 1 3-3h34a3 3 0 0 1 3 3v19a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z"
        fill="#f8d56b"
      />
      <path d="M4 22h40" stroke="#fff" strokeOpacity=".55" strokeWidth="2" />
    </svg>
  );
}

export function TextFileIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M10 4h20l10 10v30H10Z"
        fill="#fff"
        stroke="#6b7280"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M30 4v10h10"
        fill="#dbe4f5"
        stroke="#6b7280"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M16 22h18M16 28h18M16 34h12"
        stroke="#7a8599"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ImageFileIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect
        x="5"
        y="8"
        width="38"
        height="32"
        rx="2"
        fill="#fff"
        stroke="#6b7280"
        strokeWidth="2"
      />
      <circle cx="16" cy="19" r="4" fill="#f5b71d" />
      <path d="M7 38l12-12 8 8 6-6 8 8v2H7Z" fill="#3a9e3a" />
    </svg>
  );
}

export function PaintIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M24 5C12 5 4 13 4 23c0 8 6 11 11 9 3-1 4 1 4 3 0 4 3 8 8 8 11 0 17-8 17-19C44 14 36 5 24 5Z"
        fill="#fbfaf4"
        stroke="#8b887c"
        strokeWidth="2"
      />
      <circle cx="15" cy="17" r="3.4" fill="#e03b3b" />
      <circle cx="25" cy="12" r="3.4" fill="#f5b71d" />
      <circle cx="35" cy="17" r="3.4" fill="#3a9e3a" />
      <circle cx="36" cy="27" r="3.4" fill="#2a5bd7" />
    </svg>
  );
}

export function NotepadIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect
        x="8"
        y="6"
        width="32"
        height="38"
        rx="2"
        fill="#bfe0f7"
        stroke="#4a7ea8"
        strokeWidth="2"
      />
      <path d="M8 14h32" stroke="#4a7ea8" strokeWidth="2" />
      <path d="M15 4v6M24 4v6M33 4v6" stroke="#555" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M14 22h20M14 28h20M14 34h12"
        stroke="#4a7ea8"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function iconFor(name: string, node: FsNode) {
  if (node.type === "dir") return <FolderIcon />;
  return isImageFile(name) ? <ImageFileIcon /> : <TextFileIcon />;
}
