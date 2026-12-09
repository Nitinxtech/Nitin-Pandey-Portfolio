/**
 * Web Audio engine: a pencil "scratch" bed whose loudness follows scroll or
 * drag velocity, plus short percussive bursts (tap, key, thunk, whoosh, clink).
 *
 * Browsers keep an AudioContext suspended until a user gesture, and scrolling
 * is not a gesture. `installUnlock()` therefore listens for the first
 * pointerdown / keydown / touchstart anywhere on the page and creates or
 * resumes the context. Nothing touches `window` until a method is called, so
 * importing this module on the server is safe.
 *
 * Signal flow:
 *   noise -> bandpass (2-5 kHz) ----------------------\
 *   noise -> highpass (grain) -> AM gain (30-60 Hz) ---+-> scratch gain
 *   scratch gain -> compressor -> destination
 *   bursts -----------------------------> compressor
 */

export type AudioState = "none" | "suspended" | "running";

/** Peak output of the scratch bed (0..1). */
const SCRATCH_PEAK = 0.35;

class AudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private scratchGain: GainNode | null = null;
  private bandpass: BiquadFilterNode | null = null;
  private lfo: OscillatorNode | null = null;
  private bus: DynamicsCompressorNode | null = null;
  private muted = false;
  private unlockInstalled = false;
  private listeners = new Set<() => void>();

  // ---- state -------------------------------------------------------------

  getState(): AudioState {
    if (!this.ctx) return "none";
    return this.ctx.state === "running" ? "running" : "suspended";
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private publish() {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.audio = this.getState();
    }
    this.listeners.forEach((l) => l());
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) this.scratch(0);
    this.publish();
  }

  // ---- lifecycle ---------------------------------------------------------

  /** Create (once) and resume the audio graph. Call from a user gesture. */
  ensure(): void {
    if (typeof window === "undefined") return;
    if (this.ctx) {
      if (this.ctx.state !== "running") void this.ctx.resume().then(() => this.publish());
      return;
    }
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;

    const ctx = new Ctor();
    this.ctx = ctx;
    ctx.onstatechange = () => this.publish();

    // Two seconds of white noise, looped by the sources below.
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buffer;

    // Master bus: compressor keeps loud scrolls from clipping.
    const bus = ctx.createDynamicsCompressor();
    bus.threshold.value = -18;
    bus.knee.value = 20;
    bus.ratio.value = 6;
    bus.attack.value = 0.003;
    bus.release.value = 0.2;
    bus.connect(ctx.destination);
    this.bus = bus;

    const scratchGain = ctx.createGain();
    scratchGain.gain.value = 0;
    scratchGain.connect(bus);
    this.scratchGain = scratchGain;

    // Layer A: bandpassed noise, 2-5 kHz.
    const srcA = ctx.createBufferSource();
    srcA.buffer = buffer;
    srcA.loop = true;
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = 3200;
    bandpass.Q.value = 1.1;
    const gainA = ctx.createGain();
    gainA.gain.value = 0.7;
    srcA.connect(bandpass);
    bandpass.connect(gainA);
    gainA.connect(scratchGain);
    this.bandpass = bandpass;

    // Layer B: highpassed grain, amplitude modulated at 30-60 Hz.
    const srcB = ctx.createBufferSource();
    srcB.buffer = buffer;
    srcB.loop = true;
    const highpass = ctx.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 4500;
    const am = ctx.createGain();
    am.gain.value = 0.5;
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 45;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.5;
    lfo.connect(lfoDepth);
    lfoDepth.connect(am.gain);
    const gainB = ctx.createGain();
    gainB.gain.value = 0.55;
    srcB.connect(highpass);
    highpass.connect(am);
    am.connect(gainB);
    gainB.connect(scratchGain);
    this.lfo = lfo;

    srcA.start(0, Math.random() * 1.5);
    srcB.start(0, Math.random() * 1.5);
    lfo.start();

    if (ctx.state !== "running") void ctx.resume().then(() => this.publish());
    this.publish();
  }

  /**
   * Browsers only allow audio after a user gesture. Listen for the first
   * pointerdown / keydown / touchstart anywhere and unlock the context.
   * Returns a cleanup function.
   */
  installUnlock(): () => void {
    if (typeof window === "undefined" || this.unlockInstalled) return () => {};
    this.unlockInstalled = true;
    const events = ["pointerdown", "keydown", "touchstart"] as const;

    const remove = () => {
      events.forEach((e) => window.removeEventListener(e, handler, true));
      this.unlockInstalled = false;
    };
    const handler = () => {
      this.ensure();
      if (this.getState() === "running") remove();
    };
    // After the context reports "running" (resume is async) drop the listeners.
    const stop = this.subscribe(() => {
      if (this.getState() === "running") {
        remove();
        stop();
      }
    });
    events.forEach((e) => window.addEventListener(e, handler, { capture: true, passive: true }));
    return () => {
      remove();
      stop();
    };
  }

  // ---- scratch -----------------------------------------------------------

  /** Continuous scratch sound; `level` is 0..1 (scroll or drag speed). */
  scratch(level: number): void {
    if (!this.ctx || !this.scratchGain || !this.bandpass || !this.lfo) return;
    if (this.ctx.state !== "running") return;
    const t = this.ctx.currentTime;
    const audible = !this.muted && level >= 0.02;
    const flutter = 0.85 + Math.random() * 0.3;
    const target = audible ? Math.min(1, level) * SCRATCH_PEAK * flutter : 0;
    // Short attack, slightly longer release: fades in and out without clicks.
    this.scratchGain.gain.setTargetAtTime(target, t, target > 0 ? 0.015 : 0.06);
    if (audible) {
      this.bandpass.frequency.setTargetAtTime(2000 + Math.random() * 3000, t, 0.03);
      this.lfo.frequency.setTargetAtTime(30 + 30 * Math.min(1, level), t, 0.05);
    }
  }

  // ---- bursts ------------------------------------------------------------

  private burst(f1: number, f2: number, duration: number, volume: number): void {
    if (!this.ctx || this.muted || !this.noiseBuffer || !this.bus) return;
    if (this.ctx.state !== "running") return;
    const ctx = this.ctx;
    const source = ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.2;
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    filter.frequency.setValueAtTime(f1, t);
    filter.frequency.exponentialRampToValueAtTime(f2, t + duration);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume, t + duration * 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.bus);
    source.start(t, Math.random() * 1.5, duration + 0.05);
  }

  tap(): void {
    this.burst(900, 300, 0.09, 0.5);
  }

  whoosh(): void {
    this.burst(300, 3500, 1.1, 0.5);
  }

  thunk(): void {
    this.burst(180, 60, 0.3, 0.9);
  }

  key(): void {
    this.burst(2400, 1200, 0.035, 0.14);
  }

  clink(): void {
    this.burst(500, 200, 0.25, 0.5);
  }
}

export const audioEngine = new AudioEngine();
