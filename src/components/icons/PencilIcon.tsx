"use client";

import { useId } from "react";

export interface PencilIconProps {
  className?: string;
  /** Engraving text on the pencil's shaft. */
  label?: string;
}

/** The decorative graphite pencil used by the Journey and the Sketchbook. */
export function PencilIcon({ className, label = "nitinpandey.dev@gmail.com" }: PencilIconProps) {
  const uid = useId();
  const bodyId = `pencil-body-${uid}`;
  const ferruleId = `pencil-ferrule-${uid}`;

  return (
    <svg className={className} width="16" height="160" viewBox="0 0 16 160" aria-hidden="true">
      <defs>
        <linearGradient id={bodyId} x1="0" x2="1">
          <stop offset="0" stopColor="#17181a" />
          <stop offset=".3" stopColor="#55575e" />
          <stop offset=".55" stopColor="#2b2c30" />
          <stop offset="1" stopColor="#0f1012" />
        </linearGradient>
        <linearGradient id={ferruleId} x1="0" x2="1">
          <stop offset="0" stopColor="#7d7f86" />
          <stop offset=".35" stopColor="#f1f2f5" />
          <stop offset="1" stopColor="#6b6d74" />
        </linearGradient>
      </defs>
      <path d="M8 160L1.5 132h13z" fill="#d9bf92" />
      <path d="M8 160L4.8 146h6.4z" fill="#b99d70" opacity=".6" />
      <path d="M8 160l-2.7-9.5h5.4z" fill="#2a2a2d" />
      <rect x="1" y="34" width="14" height="98" fill={`url(#${bodyId})`} />
      <path d="M5.3 34v98M10.7 34v98" stroke="#000" strokeOpacity=".35" strokeWidth=".4" />
      <rect x="1" y="37" width="14" height="2.4" fill="#c4432b" />
      <text
        transform="translate(9.6 128) rotate(-90)"
        fontSize="5"
        fill="#b4b6bd"
        fontFamily="var(--font-mono), monospace"
        letterSpacing=".25"
      >
        {label}
      </text>
      <rect x="1" y="18" width="14" height="16" fill={`url(#${ferruleId})`} />
      <path d="M1 22h14M1 26h14M1 30h14" stroke="#555" strokeWidth=".5" />
      <rect x="2" y="5" width="12" height="13" rx="2.5" fill="#46484e" />
      <rect x="2" y="5" width="4" height="13" rx="2" fill="#5f6168" />
    </svg>
  );
}
