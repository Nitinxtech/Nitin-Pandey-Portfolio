"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { SketchProvider } from "@/contexts/SketchContext";
import { JourneyStatusProvider } from "@/contexts/JourneyStatusContext";
import { ThemeSwitch } from "@/components/ThemeSwitch/ThemeSwitch";
import { Island } from "@/components/Island/Island";
import { SoundToggle } from "@/components/SoundToggle/SoundToggle";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <SketchProvider>
        <JourneyStatusProvider>
          <ThemeSwitch />
          <Island />
          <SoundToggle />
          {children}
        </JourneyStatusProvider>
      </SketchProvider>
    </ThemeProvider>
  );
}
