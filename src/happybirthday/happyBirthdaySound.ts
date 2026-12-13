class HappyBirthdaySoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted = false;
  private melodyTimer: number | null = null;
  private isPlayingMelody = false;
  private listeners = new Set<(playing: boolean) => void>();

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  subscribe(fn: (playing: boolean) => void): () => void {
    this.listeners.add(fn);
    fn(this.isPlayingMelody);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    this.listeners.forEach((fn) => fn(this.isPlayingMelody));
  }

  setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.stopMelody();
    }
  }

  getMuted(): boolean {
    return this.isMuted;
  }

  getPlaying(): boolean {
    return this.isPlayingMelody;
  }

  private playTone(freq: number, startOffset: number, duration: number, gainPeak = 0.08, type: OscillatorType = 'triangle') {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const t0 = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  playSoftClick() {
    this.playTone(680, 0, 0.06, 0.045, 'sine');
  }

  playTypewriterTick() {
    this.playTone(980, 0, 0.028, 0.02, 'sine');
  }

  playCandleBlow() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    // Soft airy breath sound + celebratory chime
    const bufferSize = ctx.sampleRate * 0.35;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 600;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    // Cheerful sparkle arpeggio right after blowing
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playTone(f, 0.25 + idx * 0.09, 0.35, 0.07, 'triangle');
    });
  }

  playSparkle() {
    [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
      this.playTone(f, i * 0.07, 0.28, 0.055, 'sine');
    });
  }

  startBirthdayMelody() {
    if (this.isMuted || this.isPlayingMelody) return;
    this.isPlayingMelody = true;
    this.emit();

    // Classic "Happy Birthday to You" gentle music box notes (G major / F major warm register)
    const notes: [number, number][] = [
      [392.0, 0.32], [392.0, 0.22], [440.0, 0.5], [392.0, 0.5], [523.25, 0.5], [493.88, 0.95],
      [392.0, 0.32], [392.0, 0.22], [440.0, 0.5], [392.0, 0.5], [587.33, 0.5], [523.25, 0.95],
      [392.0, 0.32], [392.0, 0.22], [783.99, 0.5], [659.25, 0.5], [523.25, 0.45], [493.88, 0.45], [440.0, 0.8],
      [698.46, 0.32], [698.46, 0.22], [659.25, 0.5], [523.25, 0.5], [587.33, 0.5], [523.25, 1.05]
    ];

    const scheduleLoop = () => {
      if (!this.isPlayingMelody || this.isMuted) return;
      let offset = 0.05;
      notes.forEach(([freq, dur]) => {
        this.playTone(freq, offset, dur * 0.92, 0.065, 'sine');
        offset += dur;
      });
      this.melodyTimer = window.setTimeout(scheduleLoop, (offset + 0.6) * 1000);
    };

    scheduleLoop();
  }

  stopMelody() {
    if (this.melodyTimer !== null) {
      window.clearTimeout(this.melodyTimer);
      this.melodyTimer = null;
    }
    if (this.isPlayingMelody) {
      this.isPlayingMelody = false;
      this.emit();
    }
  }
}

export const happyBirthdaySound = new HappyBirthdaySoundEngine();
