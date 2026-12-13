import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc
} from 'firebase/firestore';
import { db } from '../firebase';
import { HappyBirthdaySite } from './types';
import { DEFAULT_HAPPY_BIRTHDAY_SITE } from './defaultData';
import {
  compressDataUrl,
  isEmojiMedia,
  resolveDearCrushMediaUrl
} from '../dearcrush/dearCrushFirebase';

const COLLECTION = 'happy_birthday_sites';
const MEDIA_COLLECTION = 'happy_birthday_media';
const HB_CACHE_KEY = 'hb_sites_cache_v1';
const MEDIA_CHUNK_SIZE = 320000;
const INLINE_SAFE_LIMIT = 210000;

const mediaResolveCache = new Map<string, string>();

export function normalizeHappyBirthdaySlug(raw?: string): string {
  const cleaned = (raw || '')
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .trim()
    .replace(/[^a-z0-9_-]/g, '');
  if (!cleaned || cleaned === 'default') return 'default';
  return cleaned;
}

function readLocalHbCache(): Record<string, HappyBirthdaySite> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(HB_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalHbCache(docKey: string, site: HappyBirthdaySite): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = readLocalHbCache();
    existing[docKey] = site;
    window.localStorage.setItem(HB_CACHE_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage quota issues
  }
}

function removeLocalHbCache(docKey: string): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = readLocalHbCache();
    delete existing[docKey];
    window.localStorage.setItem(HB_CACHE_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage issues
  }
}

export function getCachedHappyBirthdaySite(siteId?: string): HappyBirthdaySite | null {
  const key = normalizeHappyBirthdaySlug(siteId);
  const cache = readLocalHbCache();
  if (cache[key]) return mergeWithDefault(cache[key], key);
  if (key === 'default') return { ...DEFAULT_HAPPY_BIRTHDAY_SITE };
  return null;
}

function withTimeout<T>(promise: Promise<T>, ms = 3200): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error('Firestore request timeout'));
    }, ms);
    promise
      .then((val) => {
        window.clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        window.clearTimeout(timer);
        reject(err);
      });
  });
}

async function storeHbMediaIfLarge(value: string): Promise<string> {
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

  const refStr = `hbmedia:${mediaId}:${totalChunks}`;
  mediaResolveCache.set(refStr, value);
  return refStr;
}

export async function resolveHappyBirthdayMediaUrl(value?: string): Promise<string> {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('dcmedia:')) {
    return resolveDearCrushMediaUrl(trimmed);
  }
  if (!trimmed.startsWith('hbmedia:')) {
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
      const snap = await withTimeout(
        getDoc(doc(db, MEDIA_COLLECTION, mediaId, 'chunks', String(i))),
        3500
      );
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
    console.warn('Failed to resolve Happy Birthday chunked media:', err);
    return '';
  }
}

async function prepareMediaField(value?: string, maxDim = 960): Promise<string> {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (
    isEmojiMedia(trimmed) ||
    trimmed.startsWith('hbmedia:') ||
    trimmed.startsWith('dcmedia:') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  const optimized = await compressDataUrl(trimmed, maxDim, 0.86);
  return storeHbMediaIfLarge(optimized);
}

function normalizeMemoryPhotos(rawPhotos?: any[]) {
  const defaults = DEFAULT_HAPPY_BIRTHDAY_SITE.memoryPhotos;
  const list = Array.isArray(rawPhotos)
    ? rawPhotos
        .slice(0, 6)
        .map((p, i) => ({
          id: String(p?.id || `mem-${i + 1}`),
          url: String(p?.url || defaults[i % defaults.length]?.url || ''),
          caption: p?.caption !== undefined ? String(p.caption) : ''
        }))
    : [];
  while (list.length < 3) {
    const fallback = defaults[list.length % defaults.length];
    list.push({
      id: `mem-${list.length + 1}`,
      url: fallback.url,
      caption: fallback.caption
    });
  }
  return list;
}

function mergeWithDefault(
  raw: Partial<HappyBirthdaySite>,
  docId: string
): HappyBirthdaySite {
  return {
    ...DEFAULT_HAPPY_BIRTHDAY_SITE,
    ...raw,
    id: docId,
    slug: raw.slug || docId,
    memoryPhotos: normalizeMemoryPhotos(raw.memoryPhotos)
  };
}

export async function resolveHappyBirthdaySite(
  siteId?: string
): Promise<{ site: HappyBirthdaySite | null; notFound: boolean }> {
  const key = normalizeHappyBirthdaySlug(siteId);
  const cached = readLocalHbCache()[key];

  try {
    const snap = await withTimeout(getDoc(doc(db, COLLECTION, key)), 3200);
    if (snap.exists()) {
      const merged = mergeWithDefault(snap.data() as Partial<HappyBirthdaySite>, snap.id);
      writeLocalHbCache(key, merged);
      return {
        site: merged,
        notFound: false
      };
    }

    const allSnap = await withTimeout(getDocs(collection(db, COLLECTION)), 3200);
    const matched = allSnap.docs.find((d) => {
      const data = d.data() as Partial<HappyBirthdaySite>;
      return (
        normalizeHappyBirthdaySlug(data.slug) === key ||
        normalizeHappyBirthdaySlug(d.id) === key
      );
    });
    if (matched) {
      const merged = mergeWithDefault(matched.data() as Partial<HappyBirthdaySite>, matched.id);
      writeLocalHbCache(key, merged);
      return {
        site: merged,
        notFound: false
      };
    }
  } catch (err) {
    console.warn('Failed to load Happy Birthday site from Firestore:', err);
    if (cached) {
      return { site: mergeWithDefault(cached, key), notFound: false };
    }
  }

  if (key === 'default') {
    return { site: { ...DEFAULT_HAPPY_BIRTHDAY_SITE }, notFound: false };
  }
  if (cached) {
    return { site: mergeWithDefault(cached, key), notFound: false };
  }
  return { site: null, notFound: true };
}

export async function fetchHappyBirthdayCmsSites(): Promise<HappyBirthdaySite[]> {
  try {
    const snap = await withTimeout(getDocs(collection(db, COLLECTION)), 4500);
    const list = snap.docs.map((d) => {
      const merged = mergeWithDefault(d.data() as Partial<HappyBirthdaySite>, d.id);
      writeLocalHbCache(merged.slug || merged.id, merged);
      return merged;
    });
    list.sort((a, b) =>
      (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || '')
    );
    return list;
  } catch (err) {
    console.warn('Failed to fetch Happy Birthday CMS sites:', err);
    return [];
  }
}

export async function saveHappyBirthdayCmsSite(
  site: HappyBirthdaySite
): Promise<HappyBirthdaySite> {
  const cleanedInput = (site.id || site.slug || '').trim();
  const normalizedClient = (site.clientName || '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
  const docId = normalizeHappyBirthdaySlug(
    cleanedInput || normalizedClient || `birthday_${Date.now()}`
  );
  const now = new Date().toISOString();

  const baseMemoryPhotos = normalizeMemoryPhotos(site.memoryPhotos).slice(0, 6);

  const [
    introSticker,
    wishesSticker,
    melodySticker,
    cakeSticker,
    kissSticker,
    memoryPhotosPrepared
  ] = await Promise.all([
    prepareMediaField(site.introStickerUrl, 960),
    prepareMediaField(site.wishesStickerUrl, 960),
    prepareMediaField(site.melodyStickerUrl, 960),
    site.cakeStickerUrl ? prepareMediaField(site.cakeStickerUrl, 960) : Promise.resolve(''),
    prepareMediaField(site.kissStickerUrl, 960),
    Promise.all(
      baseMemoryPhotos.map(async (photo, idx) => ({
        id: photo.id || `mem-${idx + 1}`,
        url:
          (await prepareMediaField(photo.url, 1200)) ||
          DEFAULT_HAPPY_BIRTHDAY_SITE.memoryPhotos[idx % 3].url,
        caption: photo.caption || ''
      }))
    )
  ]);

  const payload: HappyBirthdaySite = JSON.parse(
    JSON.stringify({
      ...DEFAULT_HAPPY_BIRTHDAY_SITE,
      ...site,
      id: docId,
      slug: normalizeHappyBirthdaySlug(site.slug || docId),
      introStickerUrl: introSticker || DEFAULT_HAPPY_BIRTHDAY_SITE.introStickerUrl,
      wishesStickerUrl: wishesSticker || DEFAULT_HAPPY_BIRTHDAY_SITE.wishesStickerUrl,
      melodyStickerUrl: melodySticker || DEFAULT_HAPPY_BIRTHDAY_SITE.melodyStickerUrl,
      cakeStickerUrl: cakeSticker,
      kissStickerUrl: kissSticker || DEFAULT_HAPPY_BIRTHDAY_SITE.kissStickerUrl,
      memoryPhotos: memoryPhotosPrepared,
      createdAt: site.createdAt || now,
      updatedAt: now
    })
  );

  await setDoc(doc(db, COLLECTION, docId), payload);
  writeLocalHbCache(docId, payload);
  if (payload.slug && payload.slug !== docId) {
    writeLocalHbCache(payload.slug, payload);
  }
  return payload;
}

export async function deleteHappyBirthdayCmsSite(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
  removeLocalHbCache(id);
}
