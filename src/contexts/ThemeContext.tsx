"use client";

import { createContext, useContext, useMemo } from "react";
import type { ReactNode } from "react";
import { useThemeState } from "@/hooks/useTheme";
import type { Theme, ThemeOrigin } from "@/hooks/useTheme";

interface ThemeContextValue {
  theme: Theme;
  toggle: (origin?: ThemeOrigin) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { theme, toggle } = useThemeState();
  const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
