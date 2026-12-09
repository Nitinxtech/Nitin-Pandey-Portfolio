"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { audioEngine } from "@/lib/audio-engine";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { SketchProvider } from "@/contexts/SketchContext";
import { JourneyStatusProvider } from "@/contexts/JourneyStatusContext";
import { ThemeSwitch } from "@/components/ThemeSwitch/ThemeSwitch";
import { Island } from "@/components/Island/Island";
import { SoundToggle } from "@/components/SoundToggle/SoundToggle";

export function Providers({ children }: { children: ReactNode }) {
  // Scrolling is not a user gesture, so unlock audio on the first pointerdown,
  // keydown or touchstart anywhere on the page.
  useEffect(() => audioEngine.installUnlock(), []);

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
