// Polyphonic Web Audio SFX + Optional MP3 Preloader for Kyuu Interactive Stages
import { KyuuPunchSoundId } from './types';

export interface PunchSoundOption {
  id: KyuuPunchSoundId;
  label: string;
  shortLabel: string;
  emoji: string;
  description: string;
}

export const PUNCH_SOUND_OPTIONS: PunchSoundOption[] = [
  {
    id: 'khwat',
    label: 'ခွပ် ခွပ် ခွပ် (လက်သီးအစစ်)',
    shortLabel: 'ခွပ် (အစစ်)',
    emoji: '🥊',
    description: 'တကယ်လက်သီးနဲ့ထိုးတဲ့ အားပြင်းပြင်း ခွပ်သံ'
  },
  {
    id: 'realPunch',
    label: 'Punch (ထည့်သွင်းထားသောအသံ)',
    shortLabel: 'Punch 🔊',
    emoji: '🔥',
    description: 'အသစ်ထည့်သွင်းထားသော လက်သီးထိုးသံ (MP3)'
  },
  {
    id: 'slap',
    label: 'ဖြန်း (ပါးရိုက်သံ)',
    shortLabel: 'ဖြန်း',
    emoji: '✋',
    description: 'ပြတ်သားတဲ့ ဖြန်းခနဲ လက်ဝါးရိုက်သံ'
  },
  {
    id: 'cartoon',
    label: 'ဘွန်း (ကာတွန်းထိုးသံ)',
    shortLabel: 'ဘွန်း',
    emoji: '🤪',
    description: 'ချစ်စရာ ရယ်စရာ ကာတွန်း Boing ထိုးသံ'
  },
  {
    id: 'pillow',
    label: 'ဖုန်း (ခေါင်းအုံးထိုးသံ)',
    shortLabel: 'ဖုန်း',
    emoji: '🧸',
    description: 'နူးနူးညံ့ညံ့ အသံအုပ်အုပ် ခေါင်းအုံးရိုက်သံ'
  },
  {
    id: 'arcade',
    label: 'ဗြန်း (ဂိမ်း KO ထိုးသံ)',
    shortLabel: 'ဗြန်း (KO)',
    emoji: '💥',
    description: 'Fighting Game ထဲက အားပြင်းပြင်း KO ထိုးသံ'
  }
];

const REAL_PUNCH_MP3_URL = '/assets/aistudio/Punch_ebd31674.mp3';

let sharedAudioCtx: AudioContext | null = null;
let isGloballyMuted = false;
let saturationCurveCache: Float32Array<ArrayBuffer> | null = null;
let realPunchBuffer: AudioBuffer | null = null;
let realPunchLoadPromise: Promise<AudioBuffer | null> | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      sharedAudioCtx = new Ctx();
    }
  }
  if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function getSaturationCurve(amount = 3.2): Float32Array<ArrayBuffer> {
  if (saturationCurveCache) return saturationCurveCache;
  const samples = 1024;
  const buffer = new ArrayBuffer(samples * Float32Array.BYTES_PER_ELEMENT);
  const curve = new Float32Array(buffer);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = Math.tanh(x * amount) / Math.tanh(amount);
  }
  saturationCurveCache = curve;
  return curve;
}

function createNoiseBuffer(
  ctx: AudioContext,
  durationSec: number,
  decayPower: number,
  shape: 'exp' | 'whoosh' | 'crunch' = 'exp'
): AudioBuffer {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < sampleCount; i++) {
    const t = i / sampleCount;
    const white = Math.random() * 2 - 1;
    if (shape === 'whoosh') {
      const env = Math.sin(t * Math.PI);
      data[i] = white * env * env;
    } else if (shape === 'crunch') {
      // Micro-grain envelope for meaty "khwat" impact crack
      const grain = 0.72 + 0.28 * Math.sin(t * 280);
      data[i] = white * Math.exp(-t * decayPower) * grain;
    } else {
      data[i] = white * Math.exp(-t * decayPower);
    }
  }
  return buffer;
}

export function setKyuuSfxMuted(muted: boolean) {
  isGloballyMuted = muted;
}

export function getKyuuSfxMuted(): boolean {
  return isGloballyMuted;
}

async function loadRealPunchBuffer(): Promise<AudioBuffer | null> {
  if (typeof window === 'undefined') return null;
  if (realPunchBuffer) return realPunchBuffer;
  if (realPunchLoadPromise) return realPunchLoadPromise;

  const ctx = getAudioContext();
  if (!ctx) return null;

  realPunchLoadPromise = fetch(REAL_PUNCH_MP3_URL)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.arrayBuffer();
    })
    .then((arr) => ctx.decodeAudioData(arr))
    .then((decoded) => {
      realPunchBuffer = decoded;
      return decoded;
    })
    .catch(() => {
      realPunchLoadPromise = null;
      return null;
    });

  return realPunchLoadPromise;
}

function playRealPunchMp3(ctx: AudioContext, isCombo: boolean) {
  if (realPunchBuffer) {
    const src = ctx.createBufferSource();
    src.buffer = realPunchBuffer;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(isCombo ? 1.0 : 0.9, ctx.currentTime);
    src.playbackRate.setValueAtTime(0.95 + Math.random() * 0.1, ctx.currentTime);
    src.connect(gain).connect(ctx.destination);
    src.start(ctx.currentTime);
    return;
  }

  // Instant HTMLAudio fallback while buffer is still decoding
  try {
    const audio = new Audio(REAL_PUNCH_MP3_URL);
    audio.volume = isCombo ? 1.0 : 0.9;
    audio.play().catch(() => {});
  } catch {
    // Ignore playback errors in restricted environments
  }
  loadRealPunchBuffer();
}

export async function preloadPunchSounds(): Promise<void> {
  if (typeof window === 'undefined') return;
  getAudioContext();
  await loadRealPunchBuffer();
}

/**
 * 1. Real Heavy Body/Face Punch — "ခွပ်! ခွပ်! ခွပ်!"
 * Layers: brief air whoosh -> saturated sub/mid meaty thump -> dual-band crunch crack
 */
function playRealKhwatPunch(ctx: AudioContext, isCombo: boolean) {
  const now = ctx.currentTime;
  const jitter = 0.92 + Math.random() * 0.16; // Natural variation for rapid "ခွပ် ခွပ် ခွပ်"
  const impactTime = now + 0.012;

  // Master compressor/limiter feel via soft waveshaper
  const shaper = ctx.createWaveShaper();
  shaper.curve = getSaturationCurve(isCombo ? 3.8 : 3.2);
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(isCombo ? 0.95 : 0.85, now);
  shaper.connect(masterGain).connect(ctx.destination);

  // Layer A: Subtle fast fist whoosh before impact
  const whooshSrc = ctx.createBufferSource();
  whooshSrc.buffer = createNoiseBuffer(ctx, 0.032, 3, 'whoosh');
  const whooshFilter = ctx.createBiquadFilter();
  whooshFilter.type = 'bandpass';
  whooshFilter.frequency.setValueAtTime(1100 * jitter, now);
  whooshFilter.frequency.exponentialRampToValueAtTime(340, now + 0.03);
  whooshFilter.Q.value = 1.4;
  const whooshGain = ctx.createGain();
  whooshGain.gain.setValueAtTime(0.24, now);
  whooshSrc.connect(whooshFilter).connect(whooshGain).connect(shaper);
  whooshSrc.start(now);

  // Layer B: Deep chest/jaw "ခွပ်" sub-bass thump
  const subOsc = ctx.createOscillator();
  const subGain = ctx.createGain();
  subOsc.type = 'sine';
  subOsc.frequency.setValueAtTime((isCombo ? 190 : 165) * jitter, impactTime);
  subOsc.frequency.exponentialRampToValueAtTime(isCombo ? 32 : 40, impactTime + (isCombo ? 0.15 : 0.115));
  subGain.gain.setValueAtTime(0.001, impactTime);
  subGain.gain.linearRampToValueAtTime(isCombo ? 0.98 : 0.86, impactTime + 0.004);
  subGain.gain.exponentialRampToValueAtTime(0.001, impactTime + (isCombo ? 0.17 : 0.13));
  subOsc.connect(subGain).connect(shaper);
  subOsc.start(impactTime);
  subOsc.stop(impactTime + 0.18);

  // Layer C: Wooden/meaty mid-low "Khwat" body knock (gives the unmistakable ခွပ် tone)
  const bodyOsc = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  bodyOsc.type = 'triangle';
  bodyOsc.frequency.setValueAtTime((isCombo ? 310 : 275) * jitter, impactTime);
  bodyOsc.frequency.exponentialRampToValueAtTime(72, impactTime + 0.068);
  bodyGain.gain.setValueAtTime(0.001, impactTime);
  bodyGain.gain.linearRampToValueAtTime(0.62, impactTime + 0.002);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, impactTime + 0.075);
  bodyOsc.connect(bodyGain).connect(shaper);
  bodyOsc.start(impactTime);
  bodyOsc.stop(impactTime + 0.08);

  // Layer D: Heavy flesh-impact crunch (low-mid bandpass noise ~480-900Hz)
  const crunchSrc = ctx.createBufferSource();
  crunchSrc.buffer = createNoiseBuffer(ctx, isCombo ? 0.11 : 0.085, 6.5, 'crunch');
  const crunchFilter = ctx.createBiquadFilter();
  crunchFilter.type = 'bandpass';
  crunchFilter.frequency.setValueAtTime((isCombo ? 780 : 680) * jitter, impactTime);
  crunchFilter.frequency.exponentialRampToValueAtTime(220, impactTime + 0.075);
  crunchFilter.Q.value = 0.85;
  const crunchGain = ctx.createGain();
  crunchGain.gain.setValueAtTime(isCombo ? 0.92 : 0.8, impactTime);
  crunchGain.gain.exponentialRampToValueAtTime(0.001, impactTime + (isCombo ? 0.105 : 0.08));
  crunchSrc.connect(crunchFilter).connect(crunchGain).connect(shaper);
  crunchSrc.start(impactTime);

  // Layer E: Crisp skin-contact snap transient
  const snapSrc = ctx.createBufferSource();
  snapSrc.buffer = createNoiseBuffer(ctx, 0.036, 9, 'exp');
  const snapFilter = ctx.createBiquadFilter();
  snapFilter.type = 'bandpass';
  snapFilter.frequency.setValueAtTime((isCombo ? 2100 : 1750) * jitter, impactTime);
  snapFilter.Q.value = 1.1;
  const snapGain = ctx.createGain();
  snapGain.gain.setValueAtTime(isCombo ? 0.56 : 0.45, impactTime);
  snapGain.gain.exponentialRampToValueAtTime(0.001, impactTime + 0.034);
  snapSrc.connect(snapFilter).connect(snapGain).connect(shaper);
  snapSrc.start(impactTime);
}

/**
 * 2. Crisp Open-Palm Slap — "ဖြန်း!"
 */
function playSlapPunch(ctx: AudioContext, isCombo: boolean) {
  const now = ctx.currentTime;
  const jitter = 0.94 + Math.random() * 0.14;

  // Sharp high-mid palm crack
  const crackSrc = ctx.createBufferSource();
  crackSrc.buffer = createNoiseBuffer(ctx, isCombo ? 0.11 : 0.085, 8.5, 'crunch');
  const highFilter = ctx.createBiquadFilter();
  highFilter.type = 'bandpass';
  highFilter.frequency.setValueAtTime((isCombo ? 2500 : 2200) * jitter, now);
  highFilter.Q.value = 0.9;
  const crackGain = ctx.createGain();
  crackGain.gain.setValueAtTime(isCombo ? 0.85 : 0.72, now);
  crackGain.gain.exponentialRampToValueAtTime(0.001, now + (isCombo ? 0.1 : 0.075));
  crackSrc.connect(highFilter).connect(crackGain).connect(ctx.destination);
  crackSrc.start(now);

  // Sting sizzle tail
  const stingSrc = ctx.createBufferSource();
  stingSrc.buffer = createNoiseBuffer(ctx, 0.06, 7, 'exp');
  const stingFilter = ctx.createBiquadFilter();
  stingFilter.type = 'highpass';
  stingFilter.frequency.setValueAtTime(3100 * jitter, now);
  const stingGain = ctx.createGain();
  stingGain.gain.setValueAtTime(0.32, now);
  stingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
  stingSrc.connect(stingFilter).connect(stingGain).connect(ctx.destination);
  stingSrc.start(now);

  // Light cheek thump underneath
  const bodyOsc = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  bodyOsc.type = 'sine';
  bodyOsc.frequency.setValueAtTime(240 * jitter, now);
  bodyOsc.frequency.exponentialRampToValueAtTime(88, now + 0.055);
  bodyGain.gain.setValueAtTime(0.34, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
  bodyOsc.connect(bodyGain).connect(ctx.destination);
  bodyOsc.start(now);
  bodyOsc.stop(now + 0.065);
}

/**
 * 3. Playful Cartoon Boing Punch — "ဘွန်း!"
 */
function playCartoonPunch(ctx: AudioContext, isCombo: boolean) {
  const now = ctx.currentTime;
  const jitter = 0.94 + Math.random() * 0.12;

  // Sub-pop
  const subOsc = ctx.createOscillator();
  const subGain = ctx.createGain();
  subOsc.type = 'sine';
  subOsc.frequency.setValueAtTime(160 * jitter, now);
  subOsc.frequency.exponentialRampToValueAtTime(42, now + 0.13);
  subGain.gain.setValueAtTime(isCombo ? 0.52 : 0.44, now);
  subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
  subOsc.connect(subGain).connect(ctx.destination);
  subOsc.start(now);
  subOsc.stop(now + 0.15);

  // Comedy bouncy boing spring
  const boingOsc = ctx.createOscillator();
  const boingGain = ctx.createGain();
  boingOsc.type = 'triangle';
  boingOsc.frequency.setValueAtTime((isCombo ? 460 : 380) * jitter, now);
  boingOsc.frequency.exponentialRampToValueAtTime(115, now + 0.075);
  boingOsc.frequency.exponentialRampToValueAtTime(isCombo ? 540 : 410, now + 0.145);
  boingOsc.frequency.exponentialRampToValueAtTime(180, now + 0.2);
  boingGain.gain.setValueAtTime(0.34, now);
  boingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
  boingOsc.connect(boingGain).connect(ctx.destination);
  boingOsc.start(now);
  boingOsc.stop(now + 0.23);

  // Bright comic pop burst
  const popSrc = ctx.createBufferSource();
  popSrc.buffer = createNoiseBuffer(ctx, 0.05, 8, 'exp');
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1700, now);
  filter.Q.value = 1.6;
  const popGain = ctx.createGain();
  popGain.gain.setValueAtTime(0.38, now);
  popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
  popSrc.connect(filter).connect(popGain).connect(ctx.destination);
  popSrc.start(now);
}

/**
 * 4. Soft Pillow Thump — "ဖုန်း!"
 */
function playPillowPunch(ctx: AudioContext, isCombo: boolean) {
  const now = ctx.currentTime;
  const jitter = 0.93 + Math.random() * 0.14;

  // Muffled warm cushion thump
  const thumpOsc = ctx.createOscillator();
  const thumpGain = ctx.createGain();
  thumpOsc.type = 'sine';
  thumpOsc.frequency.setValueAtTime((isCombo ? 140 : 122) * jitter, now);
  thumpOsc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
  thumpGain.gain.setValueAtTime(0.001, now);
  thumpGain.gain.linearRampToValueAtTime(isCombo ? 0.62 : 0.52, now + 0.012);
  thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  thumpOsc.connect(thumpGain).connect(ctx.destination);
  thumpOsc.start(now);
  thumpOsc.stop(now + 0.17);

  // Soft fabric puff noise
  const puffSrc = ctx.createBufferSource();
  puffSrc.buffer = createNoiseBuffer(ctx, 0.13, 4.5, 'whoosh');
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(520 * jitter, now);
  lp.Q.value = 0.9;
  const puffGain = ctx.createGain();
  puffGain.gain.setValueAtTime(0.42, now);
  puffGain.gain.exponentialRampToValueAtTime(0.001, now + 0.125);
  puffSrc.connect(lp).connect(puffGain).connect(ctx.destination);
  puffSrc.start(now);
}

/**
 * 5. Retro Fighting-Game KO Smash — "ဗြန်း!"
 */
function playArcadePunch(ctx: AudioContext, isCombo: boolean) {
  const now = ctx.currentTime;
  const jitter = 0.95 + Math.random() * 0.1;

  // Heavy saw/square down-punch sweep through resonant lowpass
  const osc = ctx.createOscillator();
  const lp = ctx.createBiquadFilter();
  const oscGain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime((isCombo ? 290 : 230) * jitter, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + (isCombo ? 0.19 : 0.13));
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(isCombo ? 1900 : 1350, now);
  lp.frequency.exponentialRampToValueAtTime(160, now + (isCombo ? 0.19 : 0.13));
  lp.Q.value = 3.2;
  oscGain.gain.setValueAtTime(isCombo ? 0.45 : 0.36, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + (isCombo ? 0.21 : 0.15));
  osc.connect(lp).connect(oscGain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.22);

  // Crunchy arcade white-noise blast
  const blastSrc = ctx.createBufferSource();
  blastSrc.buffer = createNoiseBuffer(ctx, isCombo ? 0.18 : 0.11, 5.5, 'crunch');
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(isCombo ? 1500 : 1200, now);
  bp.Q.value = 0.7;
  const blastGain = ctx.createGain();
  blastGain.gain.setValueAtTime(isCombo ? 0.62 : 0.48, now);
  blastGain.gain.exponentialRampToValueAtTime(0.001, now + (isCombo ? 0.175 : 0.105));
  blastSrc.connect(bp).connect(blastGain).connect(ctx.destination);
  blastSrc.start(now);

  // Extra KO ping sparkle on combo hit
  if (isCombo) {
    const pingOsc = ctx.createOscillator();
    const pingGain = ctx.createGain();
    pingOsc.type = 'square';
    pingOsc.frequency.setValueAtTime(880, now);
    pingOsc.frequency.exponentialRampToValueAtTime(1320, now + 0.08);
    pingGain.gain.setValueAtTime(0.11, now);
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    pingOsc.connect(pingGain).connect(ctx.destination);
    pingOsc.start(now);
    pingOsc.stop(now + 0.13);
  }
}

export function playPunchSound(hitCount: number, soundId: KyuuPunchSoundId = 'khwat') {
  if (isGloballyMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const isCombo = hitCount > 0 && hitCount % 5 === 0;

  switch (soundId) {
    case 'realPunch':
      playRealPunchMp3(ctx, isCombo);
      break;
    case 'slap':
      playSlapPunch(ctx, isCombo);
      break;
    case 'cartoon':
      playCartoonPunch(ctx, isCombo);
      break;
    case 'pillow':
      playPillowPunch(ctx, isCombo);
      break;
    case 'arcade':
      playArcadePunch(ctx, isCombo);
      break;
    case 'khwat':
    default:
      playRealKhwatPunch(ctx, isCombo);
      break;
  }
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
