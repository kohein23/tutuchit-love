import { RoAnniversarySite } from './types';

export const RO_ANNIVERSARY_ASSETS = {
  collagePhoto1: '/photo 1.jpg',
  collagePhoto2: '/photo 2.jpg',
  collagePhoto3: '/Photo 3.jpg',
  collagePhoto4: '/photo 4.jpg',
  finalPhoto: '/photo 5.jpg',
  songCover: '/photo 6.jpg'
} as const;

export const DEFAULT_RO_ANNIVERSARY_SITE: RoAnniversarySite = {
  id: 'default',
  slug: 'default',
  clientName: 'Ro-Anniversary Demo',
  clientPhone: '',
  priceNote: 'Demo',

  foilColor: '#8e0d20',
  ginghamColor: '#c21826',

  coverLine1: 'Happy',
  coverLine2: 'Anniversary',
  coverSubtitle: '',
  coverButtonText: 'နောက်သို့',
  anniversaryDate: '2024-11-21',
  showTimer: true,
  timerLabel: 'Together For',

  envelopePrompt: 'စာအိတ်လေးကိုဖွင့်ဖတ်ပေးပါနော်',
  envelopeButtonText: 'ဖွင့်ဖို့နှိပ်ပါ',

  letterText:
    'ငါတို့အတူ ဖြတ်သန်းခဲ့တဲ့ အချိန်တွေတိုင်းက ငါ့အတွက်တော့ အမှတ်တရတွေချည်းပဲ။ အနားမှာ ရှိပေးပြီး အမြဲနားလည်ပေးလို့ ကျေးဇူးတင်ပါတယ် ကိုယ့်ရဲ့ ကောင်လေးရေ... ရှေ့ဆက်မယ့် နေ့ရက်တွေမှာလည်း ဒီထက်မက ပိုချစ်သွားပါ့မယ်။ မင်းနဲ့ ဆုံခွင့်ရခဲ့တာ ကိုယ့်ဘဝရဲ့ အကောင်းဆုံး ကံကောင်းခြင်းမို့လို့ ဘယ်တော့မှ လက်လွှတ်မှာ မဟုတ်ပါဘူး။ နောင်နှစ်ပေါင်းများစွာအထိလည်း အခုလို လက်တွဲပြီး ပျော်ရွှင်စရာ နေ့ရက်တွေကို တူတူ ဖြတ်သန်းသွားချင်ပါသေးတယ်။ ဘဝရဲ့ အချိန်တိုင်းမှာ မင်းတစ်ယောက်တည်းကိုပဲ အမြဲမြတ်နိုးနေမှာပါ။ Happy Anniversary ပါ အချစ်။',
  collagePhoto1: RO_ANNIVERSARY_ASSETS.collagePhoto1,
  collagePhoto2: RO_ANNIVERSARY_ASSETS.collagePhoto2,
  collagePhoto3: RO_ANNIVERSARY_ASSETS.collagePhoto3,
  collagePhoto4: RO_ANNIVERSARY_ASSETS.collagePhoto4,
  letterButtonText: 'နောက်သို့',

  songHeading: 'This song reminds of us...',
  songMode: 'youtube',
  youtubeUrl: 'https://www.youtube.com/watch?v=RsEZmictANA',
  songTitle: 'Taylor Swift - willow (Official Music Video)',
  songArtist: 'Taylor Swift',
  songAudioUrl: '',
  songCoverImage: RO_ANNIVERSARY_ASSETS.songCover,
  songButtonText: 'နောက်သို့',

  finalTopText: 'I love you so much',
  finalPhoto: RO_ANNIVERSARY_ASSETS.finalPhoto,
  finalBottomText: 'နှစ်တွေအကြာကြီး အတူတူရှိသွားကြရအောင်...',
  replayButtonText: 'အစမှပြန်ကြည့်မည်',

  bgMusicUrl: '',
  bgMusicTitle: ''
};

/**
 * Extracts an 11-character YouTube video ID from any standard YouTube link or raw ID.
 */
export function extractYouTubeId(input?: string): string {
  if (!input) return '';
  const trimmed = input.trim();
  if (!trimmed) return '';

  // Direct 11-char video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const host = url.hostname.toLowerCase();

    if (host.includes('youtu.be')) {
      const seg = url.pathname.replace(/^\/+/, '').split('/')[0];
      if (seg && /^[a-zA-Z0-9_-]{11}$/.test(seg)) return seg;
    }

    if (host.includes('youtube.com')) {
      const v = url.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;

      const parts = url.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live' || p === 'v');
      if (markerIdx !== -1 && parts[markerIdx + 1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[markerIdx + 1])) {
        return parts[markerIdx + 1];
      }
    }
  } catch {
    // Fallback regex for messy pasted strings
    const match = trimmed.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([a-zA-Z0-9_-]{11})/);
    if (match?.[1]) return match[1];
  }

  return '';
}

export interface RoColorPreset {
  name: string;
  foilColor: string;
  ginghamColor: string;
}

export const RO_COLOR_PRESETS: RoColorPreset[] = [
  { name: 'Crimson (မူလ)', foilColor: '#8e0d20', ginghamColor: '#c21826' },
  { name: 'Blush Pink', foilColor: '#be185d', ginghamColor: '#ec4899' },
  { name: 'Pastel Rose', foilColor: '#c95c7c', ginghamColor: '#f472b6' },
  { name: 'Royal Navy', foilColor: '#1e3a8a', ginghamColor: '#2563eb' },
  { name: 'Sky Blue', foilColor: '#1d6fa5', ginghamColor: '#38bdf8' },
  { name: 'Lavender', foilColor: '#6d28d9', ginghamColor: '#8b5cf6' },
  { name: 'Emerald', foilColor: '#065f46', ginghamColor: '#10b981' },
  { name: 'Warm Mocha', foilColor: '#6b3e26', ginghamColor: '#a1623b' }
];

function parseHexRgb(hex: string): [number, number, number] {
  const clean = (hex || '').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return [142, 13, 32];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function mixRgb(
  base: [number, number, number],
  target: [number, number, number],
  ratio: number
): [number, number, number] {
  return [
    Math.round(base[0] + (target[0] - base[0]) * ratio),
    Math.round(base[1] + (target[1] - base[1]) * ratio),
    Math.round(base[2] + (target[2] - base[2]) * ratio)
  ];
}

function rgbStr([r, g, b]: [number, number, number], alpha?: number): string {
  return alpha === undefined ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Generates harmonious CSS custom properties for any custom Satin Foil & Gingham colors.
 */
export function buildRoThemeVars(
  foilHex?: string,
  ginghamHex?: string
): Record<string, string> {
  const foil = parseHexRgb(foilHex || DEFAULT_RO_ANNIVERSARY_SITE.foilColor || '#8e0d20');
  const gingham = parseHexRgb(ginghamHex || DEFAULT_RO_ANNIVERSARY_SITE.ginghamColor || '#c21826');

  const dark = mixRgb(foil, [0, 0, 0], 0.48);
  const deeper = mixRgb(foil, [0, 0, 0], 0.62);
  const midDark = mixRgb(foil, [0, 0, 0], 0.28);
  const bright = mixRgb(foil, [255, 255, 255], 0.18);
  const highlight = mixRgb(foil, [255, 255, 255], 0.52);
  const softHighlight = mixRgb(foil, [255, 255, 255], 0.66);

  const ink = mixRgb(gingham, [0, 0, 0], 0.36);
  const ginghamTint = mixRgb(gingham, [255, 255, 255], 0.96);

  return {
    '--ro-foil-base': rgbStr(foil),
    '--ro-foil-dark': rgbStr(dark),
    '--ro-foil-deeper': rgbStr(deeper),
    '--ro-foil-mid-dark': rgbStr(midDark),
    '--ro-foil-bright': rgbStr(bright),
    '--ro-foil-glow-1': rgbStr(highlight, 0.34),
    '--ro-foil-glow-2': rgbStr(softHighlight, 0.28),
    '--ro-foil-glow-3': rgbStr(bright, 0.42),
    '--ro-foil-glow-4': rgbStr(highlight, 0.25),
    '--ro-foil-glow-5': rgbStr(foil, 0.45),
    '--ro-gingham-base': rgbStr(ginghamTint),
    '--ro-gingham-stripe': rgbStr(gingham, 0.56),
    '--ro-gingham-accent': rgbStr(gingham),
    '--ro-gingham-ink': rgbStr(ink)
  };
}

