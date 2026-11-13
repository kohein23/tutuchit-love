// Pure Web Audio API SoundController for Tutuchit Romancetic (no MP3 assets needed)

class SoundController {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private loopTimer: number | null = null;
  private stepIndex = 0;
  private listeners = new Set<(playing: boolean) => void>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  subscribe(fn: (playing: boolean) => void): () => void {
    this.listeners.add(fn);
    fn(this.isPlaying);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this.isPlaying));
  }

  getPlaying(): boolean {
    return this.isPlaying;
  }

  playKey(digit?: string) {
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const num = digit && /^\d$/.test(digit) ? parseInt(digit, 10) : 5;
      const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5, 1174.66, 493.88];
      const freq = scale[num % scale.length];

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.06, now + 0.05);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } catch {
      // Ignore audio block
    }
  }

  playError() {
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [0, 0.12].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(i === 0 ? 220 : 185, now + offset);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(0.16, now + offset + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.15);
      });
    } catch {
      // Ignore
    }
  }

  playSuccess() {
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.075;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.15, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.48);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.5);
      });
    } catch {
      // Ignore
    }
  }

  playSparkle() {
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [880, 1046.5, 1318.51, 1567.98, 2093];
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.11, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.37);
      });
    } catch {
      // Ignore
    }
  }

  playCamera() {
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Crisp camera shutter noise click
      const bufferSize = Math.floor(ctx.sampleRate * 0.06);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.012));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2200, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.28, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);

      // Soft Polaroid eject motor whirr
      const whirrOsc = ctx.createOscillator();
      const whirrGain = ctx.createGain();
      whirrOsc.type = 'sawtooth';
      whirrOsc.frequency.setValueAtTime(140, now + 0.09);
      whirrOsc.frequency.linearRampToValueAtTime(175, now + 0.45);
      whirrOsc.frequency.linearRampToValueAtTime(130, now + 0.65);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(420, now + 0.09);

      whirrGain.gain.setValueAtTime(0.001, now + 0.09);
      whirrGain.gain.linearRampToValueAtTime(0.055, now + 0.14);
      whirrGain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);

      whirrOsc.connect(lp);
      lp.connect(whirrGain);
      whirrGain.connect(ctx.destination);
      whirrOsc.start(now + 0.09);
      whirrOsc.stop(now + 0.7);
    } catch {
      // Ignore
    }
  }

  private playMusicBoxNote(freq: number, duration = 0.55, volume = 0.065) {
    const ctx = this.ensureContext();
    if (!ctx || freq <= 0) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.02);
    overtone.stop(now + duration + 0.02);
  }

  startMusic() {
    if (this.isPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.isPlaying = true;
    this.notify();

    // Gentle Canon-in-D / pentatonic music-box melody loop (frequencies in Hz)
    const melody: { f: number; b?: number }[] = [
      { f: 659.25, b: 261.63 }, // E5 + C4
      { f: 587.33 }, // D5
      { f: 523.25, b: 196.0 }, // C5 + G3
      { f: 493.88 }, // B4
      { f: 440.0, b: 220.0 }, // A4 + A3
      { f: 392.0 }, // G4
      { f: 349.23, b: 174.61 }, // F4 + F3
      { f: 392.0 }, // G4
      { f: 659.25, b: 261.63 }, // E5
      { f: 783.99 }, // G5
      { f: 659.25, b: 196.0 }, // E5
      { f: 587.33 }, // D5
      { f: 523.25, b: 220.0 }, // C5
      { f: 587.33 }, // D5
      { f: 523.25, b: 196.0 }, // C5
      { f: 0 } // soft rest
    ];

    const tick = () => {
      if (!this.isPlaying) return;
      const step = melody[this.stepIndex % melody.length];
      this.stepIndex++;
      if (step.f > 0) {
        this.playMusicBoxNote(step.f, 0.72, 0.055);
      }
      if (step.b && step.b > 0) {
        this.playMusicBoxNote(step.b, 1.05, 0.032);
      }
    };

    tick();
    this.loopTimer = window.setInterval(tick, 520);
  }

  stopMusic() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    this.notify();
  }

  toggleMusic(): boolean {
    if (this.isPlaying) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
    return this.isPlaying;
  }
}

export const soundController = new SoundController();
