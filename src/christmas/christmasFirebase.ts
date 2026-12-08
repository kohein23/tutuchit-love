import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import { db } from '../firebase';
import { ChristmasSite, ChristmasTreePhoto } from './types';
import { DEFAULT_CHRISTMAS_SITE } from './defaultData';
import { compressDataUrl } from '../utils/cmsHelpers';

export const CHRISTMAS_COLLECTION = 'christmas_sites';
export const CHRISTMAS_MEDIA_COLLECTION = 'christmas_media';
export const CHRISTMAS_CACHE_KEY = 'christmas_sites_cache_v1';

const INLINE_SAFE_LIMIT = 180 * 1024; // 180KB safe limit for inline firestore document fields
const MEDIA_CHUNK_SIZE = 220 * 1024; // 220KB chunk size
const christmasMediaCache = new Map<string, string>();

export function normalizeChristmasSiteId(raw?: string): string {
  if (!raw) return 'default';
  const normalized = raw
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .trim()
    .replace(/[^a-z0-9_-]/g, '');
  if (!normalized || normalized === 'default') return 'default';
  return normalized;
}

export function mergeWithDefaultChristmas(
  raw: Record<string, any>,
  fallbackId = 'default'
): ChristmasSite {
  const base = DEFAULT_CHRISTMAS_SITE;
  const rawSettings = raw.settings || {};
  const rawLetter = raw.letter || {};

  const rawPhotos: ChristmasTreePhoto[] =
    Array.isArray(raw.treePhotos) && raw.treePhotos.length > 0
      ? raw.treePhotos.map((p: any, idx: number) => ({
          id: String(p?.id || `tp-${idx + 1}`),
          image: String(p?.image || base.treePhotos[idx % base.treePhotos.length]?.image || ''),
          title: p?.title !== undefined ? String(p.title) : `Memory #${idx + 1}`,
          caption: p?.caption !== undefined ? String(p.caption) : '',
          date: p?.date !== undefined ? String(p.date) : '',
          rotation: typeof p?.rotation === 'number' ? p.rotation : (idx % 2 === 0 ? -2 : 2)
        }))
      : base.treePhotos;

  return {
    ...base,
    ...raw,
    id: String(raw.id || fallbackId || 'default'),
    slug: String(raw.slug || raw.id || fallbackId || 'default'),
    clientName: String(raw.clientName || base.clientName || ''),
    clientPhone: String(raw.clientPhone || ''),
    priceNote: String(raw.priceNote || ''),
    createdAt: raw.createdAt ? String(raw.createdAt) : new Date().toISOString(),
    updatedAt: raw.updatedAt ? String(raw.updatedAt) : new Date().toISOString(),
    settings: {
      ...base.settings,
      ...rawSettings,
      boyfriendName: String(rawSettings.boyfriendName || base.settings.boyfriendName),
      girlfriendName: String(rawSettings.girlfriendName || base.settings.girlfriendName),
      coverTitle: String(rawSettings.coverTitle || base.settings.coverTitle),
      coverSubtitle: String(rawSettings.coverSubtitle || base.settings.coverSubtitle),
      seasonGreeting: String(rawSettings.seasonGreeting || base.settings.seasonGreeting),
      year: String(rawSettings.year || base.settings.year),
      themeColor: String(rawSettings.themeColor || base.settings.themeColor),
      backgroundColor: String(rawSettings.backgroundColor || base.settings.backgroundColor),
      passcode: String(rawSettings.passcode || ''),
      passcodeHint: String(rawSettings.passcodeHint || ''),
      enableSnow: rawSettings.enableSnow !== false,
      activeSongId: String(rawSettings.activeSongId || base.settings.activeSongId || 'song-1')
    },
    songs: Array.isArray(raw.songs) && raw.songs.length > 0 ? raw.songs : base.songs,
    treePhotos: rawPhotos,
    letter: {
      ...base.letter,
      ...rawLetter,
      recipientName: String(rawLetter.recipientName || base.letter.recipientName),
      senderName: String(rawLetter.senderName || base.letter.senderName),
      date: String(rawLetter.date || base.letter.date),
      stampLabel: String(rawLetter.stampLabel || base.letter.stampLabel),
      waxSealText: String(rawLetter.waxSealText || base.letter.waxSealText),
      body: String(rawLetter.body || base.letter.body),
      stickerText: String(rawLetter.stickerText || base.letter.stickerText)
    },
    coupons: Array.isArray(raw.coupons) && raw.coupons.length > 0 ? raw.coupons : base.coupons
  };
}

export async function storeChristmasMediaIfLarge(value: string): Promise<string> {
  if (!value || !value.startsWith('data:') || value.length <= INLINE_SAFE_LIMIT) {
    return value;
  }

  const mediaId = `cx_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const totalChunks = Math.ceil(value.length / MEDIA_CHUNK_SIZE);

  try {
    await setDoc(doc(db, CHRISTMAS_MEDIA_COLLECTION, mediaId), {
      id: mediaId,
      totalChunks,
      createdAt: new Date().toISOString()
    });

    for (let i = 0; i < totalChunks; i++) {
      const chunkStr = value.slice(i * MEDIA_CHUNK_SIZE, (i + 1) * MEDIA_CHUNK_SIZE);
      await setDoc(doc(db, CHRISTMAS_MEDIA_COLLECTION, mediaId, 'chunks', String(i)), {
        index: i,
        data: chunkStr
      });
    }

    const refStr = `cxmedia:${mediaId}:${totalChunks}`;
    christmasMediaCache.set(refStr, value);
    return refStr;
  } catch (err) {
    console.warn('Failed to chunk Christmas media into Firestore, using inline fallback:', err);
    return value;
  }
}

export async function resolveChristmasMediaUrl(value?: string): Promise<string> {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed) return '';

  if (!trimmed.startsWith('cxmedia:')) {
    return trimmed;
  }

  if (christmasMediaCache.has(trimmed)) {
    return christmasMediaCache.get(trimmed)!;
  }

  const parts = trimmed.split(':');
  const mediaId = parts[1];
  const totalChunks = Math.max(1, parseInt(parts[2] || '1', 10) || 1);
  if (!mediaId) return '';

  try {
    const chunks: string[] = [];
    for (let i = 0; i < totalChunks; i++) {
      const snap = await getDoc(doc(db, CHRISTMAS_MEDIA_COLLECTION, mediaId, 'chunks', String(i)));
      if (!snap.exists()) return '';
      const d = snap.data();
      chunks.push(String(d.data || ''));
    }
    const combined = chunks.join('');
    if (combined) {
      christmasMediaCache.set(trimmed, combined);
    }
    return combined;
  } catch (err) {
    console.warn('Failed to resolve Christmas chunked media:', err);
    return '';
  }
}

export function readHighResChristmasImageFile(
  file: File,
  maxDim = 1400,
  quality = 0.90
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const rawData = e.target?.result as string;
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawData);
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        const fileType = (file.type || '').toLowerCase();
        const isPng = fileType === 'image/png' || file.name.toLowerCase().endsWith('.png');
        const exportMime = isPng ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(exportMime, quality);
        resolve(dataUrl);
      };
      img.onerror = () => resolve(rawData);
      img.src = rawData;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function readLocalChristmasCache(): Record<string, ChristmasSite> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CHRISTMAS_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalChristmasCache(docKey: string, site: ChristmasSite): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = readLocalChristmasCache();
    existing[docKey] = site;
    window.localStorage.setItem(CHRISTMAS_CACHE_KEY, JSON.stringify(existing));
  } catch {
    // Ignore quota issues
  }
}

export function subscribeChristmasSite(
  siteId: string | undefined,
  callback: (site: ChristmasSite | null, loading: boolean) => void
): () => void {
  const docKey = normalizeChristmasSiteId(siteId);

  // Read local cache immediately
  const cached = readLocalChristmasCache()[docKey];
  if (cached) {
    callback(cached, false);
  } else if (docKey === 'default') {
    callback(DEFAULT_CHRISTMAS_SITE, false);
  } else {
    callback(null, true);
  }

  const unsub = onSnapshot(
    doc(db, CHRISTMAS_COLLECTION, docKey),
    (snap) => {
      if (snap.exists()) {
        const merged = mergeWithDefaultChristmas(snap.data(), docKey);
        writeLocalChristmasCache(docKey, merged);
        callback(merged, false);
      } else {
        if (docKey === 'default') {
          callback(DEFAULT_CHRISTMAS_SITE, false);
        } else {
          callback(cached || null, false);
        }
      }
    },
    (err) => {
      console.warn('Christmas site listener error:', err);
      callback(cached || (docKey === 'default' ? DEFAULT_CHRISTMAS_SITE : null), false);
    }
  );

  return unsub;
}

export async function fetchChristmasCmsSites(): Promise<ChristmasSite[]> {
  try {
    const snap = await getDocs(collection(db, CHRISTMAS_COLLECTION));
    const list: ChristmasSite[] = snap.docs.map((d) =>
      mergeWithDefaultChristmas(d.data(), d.id)
    );
    list.sort((a, b) =>
      (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || '')
    );
    return list;
  } catch (err) {
    console.warn('Failed to fetch Christmas CMS sites:', err);
    return [];
  }
}

export async function saveChristmasCmsSite(site: ChristmasSite): Promise<void> {
  const docKey = normalizeChristmasSiteId(site.id || site.slug || 'couple');
  const now = new Date().toISOString();

  // Process and chunk tree photos if needed
  const processedTreePhotos = await Promise.all(
    (site.treePhotos || []).map(async (p) => {
      let img = p.image || '';
      if (img.startsWith('data:image/')) {
        img = await compressDataUrl(img, 1400, 0.90);
      }
      const chunkedImg = await storeChristmasMediaIfLarge(img);
      return {
        ...p,
        image: chunkedImg
      };
    })
  );

  const rawPayload: ChristmasSite = {
    ...site,
    id: docKey,
    slug: docKey,
    createdAt: site.createdAt || now,
    updatedAt: now,
    treePhotos: processedTreePhotos
  };

  const payload = JSON.parse(JSON.stringify(rawPayload)) as ChristmasSite;
  await setDoc(doc(db, CHRISTMAS_COLLECTION, docKey), payload);
  writeLocalChristmasCache(docKey, payload);
}

export async function deleteChristmasCmsSite(id: string): Promise<void> {
  await deleteDoc(doc(db, CHRISTMAS_COLLECTION, id));
  if (typeof window !== 'undefined') {
    try {
      const existing = readLocalChristmasCache();
      delete existing[id];
      window.localStorage.setItem(CHRISTMAS_CACHE_KEY, JSON.stringify(existing));
    } catch {
      // Ignore
    }
  }
}
