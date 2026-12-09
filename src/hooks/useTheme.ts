"use client";

import { useCallback, useSyncExternalStore } from "react";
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

/** `<html data-theme>` is the source of truth; the no-flash inline script sets it before React runs. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}
const getSnapshot = (): Theme =>
  parseStoredTheme(document.documentElement.getAttribute("data-theme")) ?? "dark";
/** Matches the server-rendered default, so hydration never mismatches. */
const getServerSnapshot = (): Theme => "dark";

/**
 * Current theme plus a `toggle` that plays a circular reveal using the View
 * Transitions API when it is available and motion is not reduced.
 */
export function useThemeState() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = useCallback((origin?: ThemeOrigin) => {
    const next = oppositeTheme(getSnapshot());
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof document.startViewTransition !== "function" || reduced || !origin) {
      applyTheme(next);
      return;
    }

    const { x, y } = origin;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    const transition = document.startViewTransition(() => applyTheme(next));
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
  }, []);

  return { theme, toggle };
}
