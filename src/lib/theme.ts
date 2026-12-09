export type Theme = "dark" | "light";

/** The other theme. */
export function oppositeTheme(theme: Theme): Theme {
  return theme === "dark" ? "light" : "dark";
}

/** Narrows an arbitrary stored value to a Theme, or null if it isn't one. */
export function parseStoredTheme(value: string | null): Theme | null {
  return value === "light" || value === "dark" ? value : null;
}

/** Theme implied by the OS/browser's colour-scheme preference. */
export function systemTheme(prefersLight: boolean): Theme {
  return prefersLight ? "light" : "dark";
}

/** Resolves the theme to use given a stored preference and the system default. */
export function resolveTheme(stored: string | null, prefersLight: boolean): Theme {
  return parseStoredTheme(stored) ?? systemTheme(prefersLight);
}
