import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc
} from 'firebase/firestore';
import { db } from '../firebase';
import { DearCrushSite } from './types';
import { DEFAULT_DEAR_CRUSH_SITE } from './defaultData';

const COLLECTION = 'dearcrush_sites';
const MEDIA_COLLECTION = 'dearcrush_media';
const MEDIA_CHUNK_SIZE = 320000;
const INLINE_SAFE_LIMIT = 210000;
const MAX_RAW_FILE_BYTES = 6 * 1024 * 1024; // 6MB

const mediaResolveCache = new Map<string, string>();

const EXT_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  jfif: 'image/jpeg',
  png: 'image/png',
  apng: 'image/apng',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  avif: 'image/avif',
  bmp: 'image/bmp',
  ico: 'image/x-icon',
  heic: 'image/heic',
  heif: 'image/heif',
  webm: 'video/webm',
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  mov: 'video/quicktime',
  ogv: 'video/ogg',
  ogg: 'video/ogg'
};

export function normalizeDearCrushSlug(raw?: string): string {
  const cleaned = (raw || '')
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .trim()
    .replace(/[^a-z0-9_-]/g, '');
  if (!cleaned || cleaned === 'default') return 'default';
  return cleaned;
}

export function isEmojiMedia(value?: string): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('emoji:')) return true;
  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('dcmedia:') ||
    trimmed.startsWith('media:')
  ) {
    return false;
  }
  // Treat short non-URL, non-path strings containing emoji/pictographs as emoji stickers
  return trimmed.length <= 24 && /\p{Extended_Pictographic}/u.test(trimmed);
}

export function extractEmojiText(value?: string): string {
  if (!value) return '';
  const trimmed = value.trim();
  if (trimmed.startsWith('emoji:')) {
    return trimmed.slice('emoji:'.length).trim();
  }
  return trimmed;
}

export function isVideoMedia(value?: string): boolean {
  if (!value) return false;
  const clean = value.trim().toLowerCase();
  return (
    clean.startsWith('data:video/') ||
    /\.(webm|mp4|mov|m4v|ogv)([?#].*)?$/.test(clean)
  );
}

export function describeMediaKind(value?: string): string {
  if (!value) return 'မူလပုံ';
  const trimmed = value.trim();
  if (isEmojiMedia(trimmed)) return 'Emoji';
  const lower = trimmed.toLowerCase();
  if (isVideoMedia(lower)) return 'Video Sticker';
  if (lower.startsWith('data:image/gif') || /\.gif([?#].*)?$/.test(lower)) return 'GIF Sticker';
  if (lower.startsWith('data:image/webp') || /\.webp([?#].*)?$/.test(lower)) return 'WebP Sticker';
  if (lower.startsWith('data:image/svg') || /\.svg([?#].*)?$/.test(lower)) return 'SVG Sticker';
  if (lower.startsWith('data:image/png') || /\.png([?#].*)?$/.test(lower)) return 'PNG Sticker';
  if (lower.startsWith('dcmedia:')) return 'Sticker / Media';
  if (lower.startsWith('http://') || lower.startsWith('https://')) return 'Link Media';
  return 'Photo / Sticker';
}

function inferMimeFromFile(file: File): string {
  if (file.type && file.type !== 'application/octet-stream') {
    return file.type.toLowerCase();
  }
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  return EXT_TO_MIME[ext] || file.type || 'image/png';
}

function patchDataUrlMime(dataUrl: string, mime: string): string {
  if (!dataUrl.startsWith('data:')) return dataUrl;
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return dataUrl;
  const header = dataUrl.slice(0, commaIdx);
  if (header.includes('application/octet-stream') || header === 'data:;base64' || header === 'data:') {
    return `data:${mime};base64${dataUrl.slice(commaIdx)}`;
  }
  return dataUrl;
}

/**
 * Reads ANY photo, sticker (PNG/GIF/WebP/APNG/SVG/AVIF), or video sticker (WebM/MP4/MOV)
 * while preserving animations and transparent backgrounds intact.
 */
export async function readAnyMediaFile(file: File, maxDim = 960): Promise<string> {
  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('ဖိုင်အရွယ်အစား 6MB ထက် ကြီးနေပါသည်။ 6MB အောက် ဖိုင် သို့မဟုတ် Direct Link (URL) ကို အသုံးပြုပေးပါ။');
  }

  const mime = inferMimeFromFile(file);

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(patchDataUrlMime(String(reader.result || ''), mime));
    reader.onerror = () => reject(new Error('ဖိုင်ဖတ်ရာတွင် အဆင်မပြေပါ'));
    reader.readAsDataURL(file);
  });

  // Preserve ALL animated, vector, video, and modern sticker formats untouched!
  const shouldKeepRaw =
    mime.startsWith('video/') ||
    mime.includes('gif') ||
    mime.includes('webp') ||
    mime.includes('apng') ||
    mime.includes('svg') ||
    mime.includes('avif') ||
    mime.includes('ico') ||
    mime.includes('heic') ||
    mime.includes('heif');

  if (shouldKeepRaw) {
    return rawDataUrl;
  }

  // For static JPEG / PNG / BMP photos, only optimize if oversized, preserving PNG transparency
  return optimizeStaticRasterDataUrl(rawDataUrl, maxDim, 0.86);
}

/**
 * Safely optimizes static raster data URLs only.
 * Never touches emojis, URLs, videos, GIFs, WebPs, APNGs, SVGs, or already-small stickers.
 */
export async function compressDataUrl(
  dataUrl: string,
  maxWidth = 960,
  quality = 0.86
): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return dataUrl;
  const lower = dataUrl.slice(0, 64).toLowerCase();
  if (
    lower.startsWith('data:image/gif') ||
    lower.startsWith('data:image/webp') ||
    lower.startsWith('data:image/apng') ||
    lower.startsWith('data:image/svg') ||
    lower.startsWith('data:image/avif') ||
    lower.startsWith('data:image/x-icon')
  ) {
    return dataUrl;
  }
  return optimizeStaticRasterDataUrl(dataUrl, maxWidth, quality);
}

async function optimizeStaticRasterDataUrl(
  dataUrl: string,
  maxWidth = 960,
  quality = 0.86
): Promise<string> {
  if (!dataUrl.startsWith('data:image/') || dataUrl.length < 160000) {
    return dataUrl;
  }

  const isPng = dataUrl.slice(0, 32).toLowerCase().startsWith('data:image/png');

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxWidth / Math.max(img.width, img.height, 1));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        // Preserve alpha transparency for PNG stickers!
        if (isPng) {
          const webp = canvas.toDataURL('image/webp', quality);
          if (webp.startsWith('data:image/webp') && webp.length < dataUrl.length) {
            resolve(webp);
            return;
          }
          const png = canvas.toDataURL('image/png');
          resolve(png.length < dataUrl.length ? png : dataUrl);
          return;
        }

        const jpeg = canvas.toDataURL('image/jpeg', quality);
        resolve(jpeg.length < dataUrl.length ? jpeg : dataUrl);
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/**
 * Stores large data URLs (animated GIF / animated WebP / WebM / MP4 / large PNG stickers)
 * in chunked Firestore docs (`dearcrush_media/{id}/chunks/{i}`) so the site document
 * never exceeds Firestore's 1MB limit.
 */
async function storeDearCrushMediaIfLarge(value: string): Promise<string> {
  if (!value || !value.startsWith('data:') || value.length <= INLINE_SAFE_LIMIT) {
    return value;
  }

  const mediaId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const totalChunks = Math.ceil(value.length / MEDIA_CHUNK_SIZE);

  await setDoc(doc(db, MEDIA_COLLECTION, mediaId), {
    id: mediaId,
    totalChunks,
    createdAt: new Date().toISOString()
  });

  for (let i = 0; i < totalChunks; i++) {
    const chunkStr = value.slice(i * MEDIA_CHUNK_SIZE, (i + 1) * MEDIA_CHUNK_SIZE);
    await setDoc(doc(db, MEDIA_COLLECTION, mediaId, 'chunks', String(i)), {
      index: i,
      data: chunkStr
    });
  }

  const refStr = `dcmedia:${mediaId}:${totalChunks}`;
  mediaResolveCache.set(refStr, value);
  return refStr;
}

export async function resolveDearCrushMediaUrl(value?: string): Promise<string> {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed) return '';

  if (!trimmed.startsWith('dcmedia:')) {
    return trimmed;
  }

  if (mediaResolveCache.has(trimmed)) {
    return mediaResolveCache.get(trimmed)!;
  }

  const parts = trimmed.split(':');
  const mediaId = parts[1];
  const totalChunks = Math.max(1, parseInt(parts[2] || '1', 10) || 1);
  if (!mediaId) return '';

  try {
    const chunks: string[] = [];
    for (let i = 0; i < totalChunks; i++) {
      const snap = await getDoc(doc(db, MEDIA_COLLECTION, mediaId, 'chunks', String(i)));
      if (!snap.exists()) return '';
      const d = snap.data();
      chunks.push(String(d.data || ''));
    }
    const combined = chunks.join('');
    if (combined) {
      mediaResolveCache.set(trimmed, combined);
    }
    return combined;
  } catch (err) {
    console.warn('Failed to resolve Dear Crush chunked media:', err);
    return '';
  }
}

async function prepareMediaFieldForSave(value?: string, maxDim = 960): Promise<string> {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (isEmojiMedia(trimmed) || trimmed.startsWith('dcmedia:') || trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
    return trimmed;
  }
  const optimized = await compressDataUrl(trimmed, maxDim, 0.86);
  return storeDearCrushMediaIfLarge(optimized);
}

function mergeWithDefault(raw: Partial<DearCrushSite>, docId: string): DearCrushSite {
  return {
    ...DEFAULT_DEAR_CRUSH_SITE,
    ...raw,
    id: docId,
    slug: raw.slug || docId,
    tauntMessages:
      Array.isArray(raw.tauntMessages) && raw.tauntMessages.length > 0
        ? raw.tauntMessages
        : DEFAULT_DEAR_CRUSH_SITE.tauntMessages
  };
}

export async function resolveDearCrushSite(
  siteId?: string
): Promise<{ site: DearCrushSite | null; notFound: boolean }> {
  const key = normalizeDearCrushSlug(siteId);
  try {
    const snap = await getDoc(doc(db, COLLECTION, key));
    if (snap.exists()) {
      return {
        site: mergeWithDefault(snap.data() as Partial<DearCrushSite>, snap.id),
        notFound: false
      };
    }

    const allSnap = await getDocs(collection(db, COLLECTION));
    const matched = allSnap.docs.find((d) => {
      const data = d.data() as Partial<DearCrushSite>;
      return normalizeDearCrushSlug(data.slug) === key || normalizeDearCrushSlug(d.id) === key;
    });
    if (matched) {
      return {
        site: mergeWithDefault(matched.data() as Partial<DearCrushSite>, matched.id),
        notFound: false
      };
    }
  } catch (err) {
    console.warn('Failed to load Dear Crush site from Firestore:', err);
  }

  if (key === 'default') {
    return { site: { ...DEFAULT_DEAR_CRUSH_SITE }, notFound: false };
  }
  return { site: null, notFound: true };
}

export async function fetchDearCrushCmsSites(): Promise<DearCrushSite[]> {
  const snap = await getDocs(collection(db, COLLECTION));
  return snap.docs.map((d) => mergeWithDefault(d.data() as Partial<DearCrushSite>, d.id));
}

export async function saveDearCrushCmsSite(site: DearCrushSite): Promise<DearCrushSite> {
  const docId = normalizeDearCrushSlug(site.id || site.slug || site.clientName || `crush_${Date.now()}`);
  const now = new Date().toISOString();

  const [introImg, questionImg, successImg, badgeLogo] = await Promise.all([
    prepareMediaFieldForSave(site.introImage, 960),
    prepareMediaFieldForSave(site.questionImage, 960),
    prepareMediaFieldForSave(site.successImage, 960),
    site.badgeLogoUrl ? prepareMediaFieldForSave(site.badgeLogoUrl, 400) : Promise.resolve('')
  ]);

  const payload: DearCrushSite = JSON.parse(
    JSON.stringify({
      ...DEFAULT_DEAR_CRUSH_SITE,
      ...site,
      id: docId,
      slug: normalizeDearCrushSlug(site.slug || docId),
      introImage: introImg || DEFAULT_DEAR_CRUSH_SITE.introImage,
      questionImage: questionImg || DEFAULT_DEAR_CRUSH_SITE.questionImage,
      successImage: successImg || DEFAULT_DEAR_CRUSH_SITE.successImage,
      badgeLogoUrl: badgeLogo,
      createdAt: site.createdAt || now,
      updatedAt: now
    })
  );

  await setDoc(doc(db, COLLECTION, docId), payload);
  return payload;
}

export async function deleteDearCrushCmsSite(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
