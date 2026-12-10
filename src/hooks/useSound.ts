"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { audioEngine } from "@/lib/audio-engine";
import type { AudioState } from "@/lib/audio-engine";

/**
 * Shared sound effects. All instances talk to the same underlying
 * AudioContext (there can only be one), so toggling mute anywhere in the
 * tree affects every component using this hook.
 */
export function useSound() {
  const [muted, setMutedState] = useState(() => audioEngine.isMuted());
  const audioState = useSyncExternalStore<AudioState>(
    audioEngine.subscribe,
    () => audioEngine.getState(),
    () => "none"
  );

  const ensure = useCallback(() => audioEngine.ensure(), []);
  const tap = useCallback(() => audioEngine.tap(), []);
  const whoosh = useCallback(() => audioEngine.whoosh(), []);
  const thunk = useCallback(() => audioEngine.thunk(), []);
  const key = useCallback(() => audioEngine.key(), []);
  const clink = useCallback(() => audioEngine.clink(), []);
  const clack = useCallback(() => audioEngine.clack(), []);
  const mouseClick = useCallback(() => audioEngine.mouseClick(), []);
  const startup = useCallback(() => audioEngine.startup(), []);
  const scratch = useCallback((level: number) => audioEngine.scratch(level), []);

  const setMuted = useCallback((next: boolean) => {
    audioEngine.setMuted(next);
    setMutedState(next);
  }, []);

  const toggleMuted = useCallback(() => {
    setMuted(!audioEngine.isMuted());
  }, [setMuted]);

  return {
    muted,
    audioState,
    ensure,
    tap,
    whoosh,
    thunk,
    key,
    clink,
    clack,
    mouseClick,
    startup,
    scratch,
    setMuted,
    toggleMuted,
  };
}
