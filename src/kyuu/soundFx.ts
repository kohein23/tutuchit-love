// Polyphonic Web Audio SFX + Optional MP3 Preloader for Kyuu Interactive Stages

let sharedAudioCtx: AudioContext | null = null;
let isGloballyMuted = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      sharedAudioCtx = new Ctx();
    }
  }
  if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function setKyuuSfxMuted(muted: boolean) {
  isGloballyMuted = muted;
}

export function getKyuuSfxMuted(): boolean {
  return isGloballyMuted;
}

const SINGLE_PUNCH_URLS = Array.from({ length: 8 }, (_, i) => `/sounds/face-punch-${i + 1}.mp3`);
const COMBO_PUNCH_URLS = Array.from({ length: 5 }, (_, i) => `/sounds/face-punch-combo-${i + 1}.mp3`);

const preloadedBuffers = new Map<string, AudioBuffer>();
let preloadAttempted = false;

export async function preloadPunchSounds(): Promise<void> {
  if (preloadAttempted || typeof window === 'undefined') return;
  preloadAttempted = true;
  const ctx = getAudioContext();
  if (!ctx) return;

  const allUrls = [...SINGLE_PUNCH_URLS, ...COMBO_PUNCH_URLS];
  // Probe first file to see if /sounds/*.mp3 exists before requesting all 13
  try {
    const probe = await fetch(SINGLE_PUNCH_URLS[0]);
    const contentType = probe.headers.get('content-type') || '';
    if (!probe.ok || contentType.includes('text/html')) {
      return; // Fallback to Web Audio 3-layer punch synth
    }
    const firstBuf = await ctx.decodeAudioData(await probe.arrayBuffer());
    preloadedBuffers.set(SINGLE_PUNCH_URLS[0], firstBuf);
  } catch {
    return;
  }

  await Promise.all(
    allUrls.slice(1).map(async (url) => {
      try {
        const res = await fetch(url);
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || contentType.includes('text/html')) return;
        const arr = await res.arrayBuffer();
        const buf = await ctx.decodeAudioData(arr);
        preloadedBuffers.set(url, buf);
      } catch {
        // ignore missing individual clip
      }
    })
  );
}

function playSynthPunch(isCombo = false) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Layer 1: Sub-bass thump
  const subOsc = ctx.createOscillator();
  const subGain = ctx.createGain();
  subOsc.type = 'sine';
  subOsc.frequency.setValueAtTime(isCombo ? 175 : 145, now);
  subOsc.frequency.exponentialRampToValueAtTime(36, now + 0.14);
  subGain.gain.setValueAtTime(isCombo ? 0.55 : 0.45, now);
  subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  subOsc.connect(subGain).connect(ctx.destination);
  subOsc.start(now);
  subOsc.stop(now + 0.17);

  // Layer 2: Playful cartoon mid-body boing/pop
  const midOsc = ctx.createOscillator();
  const midGain = ctx.createGain();
  midOsc.type = 'triangle';
  midOsc.frequency.setValueAtTime(isCombo ? 420 : 320, now);
  midOsc.frequency.exponentialRampToValueAtTime(95, now + 0.09);
  midGain.gain.setValueAtTime(0.32, now);
  midGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
  midOsc.connect(midGain).connect(ctx.destination);
  midOsc.start(now);
  midOsc.stop(now + 0.11);

  // Layer 3: Crisp slap noise burst
  const bufferSize = Math.floor(ctx.sampleRate * 0.06);
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
  }
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = noiseBuffer;
  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.setValueAtTime(isCombo ? 1800 : 1400, now);
  bandpass.Q.value = 1.2;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(isCombo ? 0.48 : 0.38, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
  noiseSrc.connect(bandpass).connect(noiseGain).connect(ctx.destination);
  noiseSrc.start(now);
}

export function playPunchSound(hitCount: number) {
  if (isGloballyMuted) return;
  const isCombo = hitCount > 0 && hitCount % 5 === 0;
  const pool = isCombo ? COMBO_PUNCH_URLS : SINGLE_PUNCH_URLS;
  const chosenUrl = pool[Math.floor(Math.random() * pool.length)];
  const ctx = getAudioContext();
  const cachedBuf = preloadedBuffers.get(chosenUrl);

  if (ctx && cachedBuf) {
    const src = ctx.createBufferSource();
    src.buffer = cachedBuf;
    const gain = ctx.createGain();
    gain.gain.value = 0.85;
    src.connect(gain).connect(ctx.destination);
    src.start(0);
    return;
  }

  playSynthPunch(isCombo);
}

export function playHarpChime() {
  if (isGloballyMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Romantic Cmaj9 arpeggio (C5, E5, G5, D6)
  const notes = [523.25, 659.25, 783.99, 1174.66];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const startTime = now + idx * 0.075;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(0.18, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.55);
    osc.connect(gain).connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + 0.58);
  });
}

export function playPaperRustleAndChime() {
  if (isGloballyMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Soft filtered noise burst simulating paper slip draw
  const bufferSize = Math.floor(ctx.sampleRate * 0.16);
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.sin((i / bufferSize) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env * 0.6;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 1200;
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.15, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  noise.connect(filter).connect(nGain).connect(ctx.destination);
  noise.start(now);

  // Subtle sparkle chime right after
  const osc = ctx.createOscillator();
  const cGain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(880, now + 0.06);
  osc.frequency.exponentialRampToValueAtTime(1318.5, now + 0.22);
  cGain.gain.setValueAtTime(0.12, now + 0.06);
  cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
  osc.connect(cGain).connect(ctx.destination);
  osc.start(now + 0.06);
  osc.stop(now + 0.37);
}

export function playTypewriterTick() {
  if (isGloballyMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(640 + Math.random() * 160, now);
  osc.frequency.exponentialRampToValueAtTime(220, now + 0.025);
  gain.gain.setValueAtTime(0.035, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.035);
}
