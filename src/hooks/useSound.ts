"use client";

import { useCallback, useState } from "react";
import { audioEngine } from "@/lib/audio-engine";

/**
 * Shared sound effects. All instances talk to the same underlying
 * AudioContext (there can only be one), so toggling mute anywhere in the
 * tree affects every component using this hook.
 */
export function useSound() {
  const [muted, setMutedState] = useState(() => audioEngine.isMuted());

  const ensure = useCallback(() => audioEngine.ensure(), []);
  const tap = useCallback(() => audioEngine.tap(), []);
  const whoosh = useCallback(() => audioEngine.whoosh(), []);
  const thunk = useCallback(() => audioEngine.thunk(), []);
  const key = useCallback(() => audioEngine.key(), []);
  const clink = useCallback(() => audioEngine.clink(), []);
  const scratch = useCallback((level: number) => audioEngine.scratch(level), []);

  const setMuted = useCallback((next: boolean) => {
    audioEngine.setMuted(next);
    setMutedState(next);
  }, []);

  const toggleMuted = useCallback(() => {
    setMuted(!audioEngine.isMuted());
  }, [setMuted]);

  return { muted, ensure, tap, whoosh, thunk, key, clink, scratch, setMuted, toggleMuted };
}
