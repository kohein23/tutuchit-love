import { ChristmasSong } from './types';

export type ChristmasMusicSourceKind =
  | 'youtube'
  | 'spotify'
  | 'soundcloud'
  | 'gdrive'
  | 'audio'
  | 'external'
  | 'none';

export interface ParsedChristmasMusicSource {
  kind: ChristmasMusicSourceKind;
  raw: string;
  youtubeId?: string;
  embedUrl?: string;
  audioUrl?: string;
  externalUrl?: string;
  label: string;
}

/**
 * Extracts an 11-character YouTube Video ID from standard, music.youtube, shorts, live, or embed URLs.
 */
export function extractChristmasYouTubeId(input?: string): string {
  if (!input) return '';
  const trimmed = input.trim();
  if (!trimmed) return '';

  // Already a pure 11-char ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  // Try URL parsing first for reliability across query params
  try {
    const withProtocol =
      trimmed.startsWith('http://') || trimmed.startsWith('https://')
        ? trimmed
        : `https://${trimmed}`;
    const url = new URL(withProtocol);
    const host = url.hostname.toLowerCase();

    if (host.includes('youtu.be')) {
      const seg = url.pathname.replace(/^\/+/, '').split('/')[0];
      if (seg && /^[a-zA-Z0-9_-]{11}$/.test(seg)) return seg;
    }

    if (host.includes('youtube.com') || host.includes('youtube-nocookie.com')) {
      const vParam = url.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;

      const pathMatch = url.pathname.match(/^\/(?:embed|v|shorts|live)\/([a-zA-Z0-9_-]{11})/);
      if (pathMatch?.[1]) return pathMatch[1];
    }
  } catch {
    // Fallback to regex below
  }

  const regexMatch = trimmed.match(
    /(?:youtu\.be\/|(?:music\.)?youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/|live\/))([a-zA-Z0-9_-]{11})/
  );
  return regexMatch?.[1] || '';
}

export function getRawSongLink(song?: Partial<ChristmasSong> | null): string {
  if (!song) return '';
  const url = (song.musicUrl || '').trim();
  if (url) return url;
  const audio = (song.audioUrl || '').trim();
  if (audio) return audio;
  const yt = (song.youtubeVideoId || '').trim();
  if (yt) return yt;
  return '';
}

export function parseChristmasMusicSource(
  song?: Partial<ChristmasSong> | null
): ParsedChristmasMusicSource {
  const raw = getRawSongLink(song);
  if (!raw) {
    return { kind: 'none', raw: '', label: 'Built-in Music Box' };
  }

  // 1. Uploaded Firestore audio or data:audio URI
  if (raw.startsWith('firestore-audio:') || raw.startsWith('data:audio/')) {
    return {
      kind: 'audio',
      raw,
      audioUrl: raw,
      label: 'Uploaded Audio'
    };
  }

  // 2. YouTube (URL or 11-char ID)
  const ytId = extractChristmasYouTubeId(raw);
  if (ytId) {
    return {
      kind: 'youtube',
      raw,
      youtubeId: ytId,
      embedUrl: `https://www.youtube.com/embed/${ytId}?autoplay=1`,
      externalUrl: `https://www.youtube.com/watch?v=${ytId}`,
      label: 'YouTube'
    };
  }

  const lower = raw.toLowerCase();

  // 3. Spotify
  const spotifyMatch = raw.match(
    /open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode)\/([a-zA-Z0-9]+)/i
  );
  if (spotifyMatch) {
    const [, type, id] = spotifyMatch;
    return {
      kind: 'spotify',
      raw,
      embedUrl: `https://open.spotify.com/embed/${type}/${id}?utm_source=generator`,
      externalUrl: raw,
      label: 'Spotify'
    };
  }

  // 4. SoundCloud
  if (lower.includes('soundcloud.com/') || lower.includes('on.soundcloud.com/')) {
    const normalized = raw.startsWith('http') ? raw : `https://${raw}`;
    return {
      kind: 'soundcloud',
      raw: normalized,
      embedUrl: `https://w.soundcloud.com/player/?url=${encodeURIComponent(
        normalized
      )}&color=%23991b1b&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`,
      externalUrl: normalized,
      label: 'SoundCloud'
    };
  }

  // 5. Google Drive file
  const gdriveMatch =
    raw.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i) ||
    raw.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/i);
  if (gdriveMatch?.[1]) {
    const fileId = gdriveMatch[1];
    return {
      kind: 'gdrive',
      raw,
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      externalUrl: raw,
      label: 'Google Drive'
    };
  }

  // 6. Explicit audio file extensions or direct CDN/Dropbox audio URLs
  const normalizedUrl =
    raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('/')
      ? raw
      : `https://${raw}`;

  const looksLikeDirectAudio =
    /\.(mp3|m4a|wav|ogg|aac|flac|opus|webm)(\?|#|$)/i.test(lower) ||
    lower.includes('firebasestorage.googleapis.com') ||
    lower.includes('dl.dropboxusercontent.com');

  if (looksLikeDirectAudio) {
    // Convert dropbox ?dl=0 to raw=1 if needed
    const finalAudioUrl = normalizedUrl.includes('dropbox.com')
      ? normalizedUrl.replace(/[?&]dl=0\b/, '?raw=1')
      : normalizedUrl;
    return {
      kind: 'audio',
      raw: normalizedUrl,
      audioUrl: finalAudioUrl,
      externalUrl: normalizedUrl,
      label: 'Direct Audio / MP3'
    };
  }

  // 7. Known webpage platforms (TikTok, Apple Music, Joox, Facebook, etc.) -> external embed/link
  const knownExternalPlatforms = [
    'tiktok.com',
    'music.apple.com',
    'joox.com',
    'facebook.com',
    'fb.watch',
    'instagram.com',
    't.me',
    'telegram.me',
    'music.163.com',
    'deezer.com',
    'tidal.com'
  ];

  if (knownExternalPlatforms.some((domain) => lower.includes(domain))) {
    return {
      kind: 'external',
      raw: normalizedUrl,
      externalUrl: normalizedUrl,
      label: 'External Music Link'
    };
  }

  // 8. Other generic URLs: attempt audio stream first (with graceful external-link fallback in player)
  return {
    kind: 'audio',
    raw: normalizedUrl,
    audioUrl: normalizedUrl,
    externalUrl: normalizedUrl,
    label: 'Music / Audio Link'
  };
}

export function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
