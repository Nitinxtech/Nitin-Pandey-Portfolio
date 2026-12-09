"use client";

import { useCallback, useState } from "react";
import { oppositeTheme, parseStoredTheme, type Theme } from "@/lib/theme";

export type { Theme };

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Storage can throw in private-browsing modes; the theme still applies for this session.
  }
}

export interface ThemeOrigin {
  x: number;
  y: number;
}

/**
 * Reads the theme the no-flash inline script already applied to
 * `<html data-theme>`, and exposes a `toggle` that plays a circular reveal
 * using the View Transitions API when it's available and motion isn't
 * reduced.
 */
export function useThemeState() {
  // Matches the server-rendered default in layout.tsx so hydration never
  // mismatches; on the client this lazy initializer reads the attribute the
  // no-flash inline script already set before React ever ran.
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof document === "undefined") return "dark";
    return parseStoredTheme(document.documentElement.getAttribute("data-theme")) ?? "dark";
  });

  const toggle = useCallback((origin?: ThemeOrigin) => {
    setTheme((prev) => {
      const next = oppositeTheme(prev);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const canAnimate = typeof document.startViewTransition === "function" && !reduced && origin;

      if (!canAnimate || !origin) {
        applyTheme(next);
        return next;
      }

      const { x, y } = origin;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      const transition = document.startViewTransition!(() => {
        applyTheme(next);
      });
      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`],
            },
            { duration: 650, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" }
          );
        })
        .catch(() => {
          /* older browsers without this pseudo-element support: theme still applied */
        });
      return next;
    });
  }, []);

  return { theme, toggle };
}
