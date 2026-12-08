// Christmas Sound Controller with pure Web Audio synthesis & playlist management

class ChristmasSoundController {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private currentTrackIdx = 0;
  private audioEl: HTMLAudioElement | null = null;
  private listeners = new Set<(playing: boolean, trackIdx: number) => void>();
  private musicBoxTimer: number | null = null;
  private melodyStep = 0;

  // Jingle Bells music box melody notes (freq in Hz)
  private readonly JINGLE_BELLS = [
    659.25, 659.25, 659.25, // E E E
    659.25, 659.25, 659.25, // E E E
    659.25, 783.99, 523.25, 587.33, 659.25, // E G C D E
    698.46, 698.46, 698.46, 698.46, // F F F F
    698.46, 659.25, 659.25, 659.25, 659.25, // F E E E E
    659.25, 587.33, 587.33, 659.25, 587.33, 783.99 // E D D E D G
  ];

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

  subscribe(fn: (playing: boolean, trackIdx: number) => void): () => void {
    this.listeners.add(fn);
    fn(this.isPlaying, this.currentTrackIdx);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this.isPlaying, this.currentTrackIdx));
  }

  getPlaying(): boolean {
    return this.isPlaying;
  }

  getCurrentTrack(): number {
    return this.currentTrackIdx;
  }

  setTrack(idx: number) {
    this.currentTrackIdx = idx;
    this.notify();
  }

  // Play realistic music box chime
  playChime(freq: number, duration = 0.6) {
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      // Sine wave with slight harmonic for sparkling music box chime
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.05);
    } catch {
      // Ignore
    }
  }

  // Christmas Sparkle / Santa Bell Effect
  playChristmasSparkle() {
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const notes = [783.99, 987.77, 1174.66, 1318.51, 1567.98, 1975.53];
      notes.forEach((freq, i) => {
        window.setTimeout(() => this.playChime(freq, 0.45), i * 65);
      });
    } catch {
      // Ignore
    }
  }

  // Envelope seal break & letter unfold sound
  playEnvelopeOpen() {
    try {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Soft paper rustle / whoosh
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.18);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);

      window.setTimeout(() => this.playChristmasSparkle(), 120);
    } catch {
      // Ignore
    }
  }

  // Key / button click
  playClick() {
    this.playChime(880, 0.08);
  }

  // Play internal holiday music box loop if no external mp3
  startMusicBox() {
    if (this.musicBoxTimer) return;
    this.isPlaying = true;
    this.notify();

    const playNext = () => {
      if (!this.isPlaying) return;
      const note = this.JINGLE_BELLS[this.melodyStep % this.JINGLE_BELLS.length];
      this.playChime(note, 0.55);
      this.melodyStep++;
      this.musicBoxTimer = window.setTimeout(playNext, 290);
    };
    playNext();
  }

  stopMusicBox() {
    if (this.musicBoxTimer) {
      window.clearTimeout(this.musicBoxTimer);
      this.musicBoxTimer = null;
    }
    this.isPlaying = false;
    this.notify();
  }

  toggleMusic() {
    if (this.isPlaying) {
      this.stopMusicBox();
    } else {
      this.startMusicBox();
    }
  }

  stopAll() {
    this.stopMusicBox();
  }
}

export const christmasSound = new ChristmasSoundController();
