/**
 * Small Web Audio sound engine: a looping filtered-noise "scratch" bed whose
 * gain tracks drag/draw speed, plus short percussive bursts for taps,
 * key-clacks, whooshes and thunks. Ported from the static prototype. Safe to
 * import on the server — nothing runs until `ensure()` is called from a user
 * gesture in the browser.
 */
class AudioEngine {
  private ctx: AudioContext | null = null;
  private noiseGain: GainNode | null = null;
  private bandpass: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) this.scratch(0);
  }

  /** Create (once) and resume the audio graph. Must be called from a user gesture. */
  ensure(): void {
    if (typeof window === "undefined") return;
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return;
    }
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;

    const n = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, n, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buffer;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = 3200;
    bandpass.Q.value = 0.8;

    const highpass = ctx.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 1400;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    source.connect(bandpass);
    bandpass.connect(highpass);
    highpass.connect(gain);
    gain.connect(ctx.destination);
    source.start();

    this.bandpass = bandpass;
    this.noiseGain = gain;
  }

  /** Continuous scratch sound; level is 0..1 (speed of drag/draw). */
  scratch(level: number): void {
    if (!this.ctx || !this.noiseGain || !this.bandpass) return;
    const t = this.ctx.currentTime;
    const gainTarget = this.muted || level < 0.02 ? 0 : level * (0.16 + Math.random() * 0.26);
    this.noiseGain.gain.setTargetAtTime(gainTarget, t, 0.02);
    if (level > 0.02) {
      this.bandpass.frequency.setTargetAtTime(2200 + Math.random() * 3400, t, 0.03);
    }
  }

  private burst(f1: number, f2: number, duration: number, volume: number): void {
    if (!this.ctx || this.muted || !this.noiseBuffer) return;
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
    gain.connect(ctx.destination);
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
